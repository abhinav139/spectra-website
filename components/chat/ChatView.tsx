'use client';

import { useEffect, useRef, useState, Fragment } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { TileKind } from '@/lib/spectraEngine';
import { renderTile } from './tiles';

type Msg =
  | { role: 'user'; text: string }
  | { role: 'bot'; paras: string[]; tile?: TileKind; label?: string; streaming: boolean; error?: boolean };

/** Render `**bold**` spans inside bot prose as <strong> — no raw HTML. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**') ? (
          <strong key={i}>{p.slice(2, -2)}</strong>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

/** Hide the hidden tags (and any partial tag) while text is still streaming. */
function stripStreamTags(s: string): string {
  const i = s.search(/<(artifact|signal)/i);
  let t = i >= 0 ? s.slice(0, i) : s;
  t = t.replace(/<[^>]*$/, ''); // a `<` that may be starting a tag
  return t;
}

export default function ChatView() {
  const router = useRouter();
  const params = useSearchParams();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const didInit = useRef(false);
  const messagesRef = useRef<Msg[]>([]);
  messagesRef.current = messages;

  // Seed the first message from the landing's ?q= once params populate
  // (/chat is statically prerendered → params are empty on the first tick).
  useEffect(() => {
    if (didInit.current) return;
    const q = (params?.get('q') ?? '').trim();
    if (!q) return;
    didInit.current = true;
    void send(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  // Replace the trailing bot message (the streaming one) via updater.
  const updateBot = (fn: (m: Extract<Msg, { role: 'bot' }>) => Extract<Msg, { role: 'bot' }>) => {
    setMessages((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i >= 0; i--) {
        const m = next[i];
        if (m.role === 'bot') {
          next[i] = fn(m);
          break;
        }
      }
      return next;
    });
  };

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setBusy(true);

    // History = everything before this turn (user + finalized bot text).
    const history = messagesRef.current
      .filter((m) => m.role === 'user' || (m.role === 'bot' && !m.streaming && !m.error))
      .map((m) => (m.role === 'user' ? { role: 'user', text: m.text } : { role: 'bot', text: m.paras.join('\n\n') }));

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'bot', paras: [], tile: undefined, label: undefined, streaming: true },
    ]);

    const ac = new AbortController();
    const timeout = setTimeout(() => ac.abort(), 45_000);
    let acc = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: q, history }),
        signal: ac.signal,
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });

        let nl: number;
        while ((nl = buf.indexOf('\n\n')) !== -1) {
          const frame = buf.slice(0, nl);
          buf = buf.slice(nl + 2);
          let event = 'message';
          const dataLines: string[] = [];
          for (const line of frame.split('\n')) {
            if (line.startsWith('event:')) event = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
          }
          if (!dataLines.length) continue;
          const data = JSON.parse(dataLines.join('\n'));

          if (event === 'text') {
            acc += data.chunk ?? '';
            const visible = stripStreamTags(acc);
            updateBot((m) => ({ ...m, paras: visible ? [visible] : [], streaming: true }));
          } else if (event === 'final') {
            updateBot((m) => ({
              ...m,
              paras: Array.isArray(data.paras) && data.paras.length ? data.paras : m.paras,
              tile: data.tile,
              label: data.label,
              streaming: false,
            }));
          } else if (event === 'error') {
            throw new Error(data.message || 'stream error');
          }
        }
      }
      // Stream ended without a final event → settle whatever we have.
      updateBot((m) => (m.streaming ? { ...m, streaming: false } : m));
    } catch (err) {
      const aborted = (err as Error).name === 'AbortError';
      updateBot((m) => ({
        ...m,
        streaming: false,
        error: true,
        paras: [aborted ? 'That took too long — please try again.' : "I couldn't reach the assistant just now. Please try again in a moment."],
      }));
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  }

  const autoGrow = () => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  };

  const submit = () => {
    if (!draft.trim() || busy) return;
    const q = draft;
    setDraft('');
    requestAnimationFrame(autoGrow);
    void send(q);
  };

  return (
    <div className="app">
      <div className="grain" />
      <div className="chat">
        <header className="chat-top">
          <div className="chat-session">
            <span className="chat-session-dot" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="logo-chip"><img src="/spectra/spectra-logo.webp" alt="ASBL Spectra" /></span>
            <span style={{ color: 'var(--on-bg-2)' }}>Ready-To-Move 3-BHK</span>
          </div>
          <button className="chat-reset" onClick={() => router.push('/')}>↺ Start over</button>
        </header>

        <div className="messages">
          {messages.map((m, i) => {
            if (m.role === 'user') {
              return (
                <div className="msg user" key={i}>
                  <div className="msg-role"><span className="msg-role-dot" />You</div>
                  <div className="msg-body">{m.text}</div>
                </div>
              );
            }
            const empty = m.streaming && m.paras.length === 0;
            return (
              <div className="msg bot" key={i}>
                <div className="msg-role"><span className="msg-role-dot" />Spectra assistant</div>
                {empty ? (
                  <div className="typing"><span /><span /><span /></div>
                ) : (
                  <div className="msg-body">
                    {m.paras.map((p, j) => (
                      <p key={j}><RichText text={p} /></p>
                    ))}
                  </div>
                )}
                {!m.streaming && m.tile && (
                  <div className="msg-artifact">
                    <div className="artifact-label"><span>{m.label ?? 'Details'}</span></div>
                    {renderTile(m.tile)}
                  </div>
                )}
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        <div className="composer">
          <div className="composer-inner">
            <div className="askbar">
              <textarea
                ref={taRef}
                className="askbar-input"
                rows={1}
                value={draft}
                placeholder="Ask a follow-up…"
                onChange={(e) => { setDraft(e.target.value); autoGrow(); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
                }}
              />
              <button className="askbar-send" onClick={submit} disabled={!draft.trim() || busy} aria-label="Send">
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
