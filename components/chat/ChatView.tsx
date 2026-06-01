'use client';

import { useEffect, useRef, useState, Fragment } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { routeQuery, type Reply } from '@/lib/spectraEngine';
import { renderTile } from './tiles';

type Msg =
  | { role: 'user'; text: string }
  | { role: 'bot'; reply: Reply }
  | { role: 'typing' };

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

export default function ChatView() {
  const router = useRouter();
  const params = useSearchParams();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const taRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const didInit = useRef(false);

  // Seed the first message from the landing's ?q=. /chat is statically
  // prerendered, so useSearchParams() is empty on the first client tick and
  // populates shortly after — depend on `params` and guard with didInit so we
  // fire exactly once, when the query actually arrives.
  useEffect(() => {
    if (didInit.current) return;
    const q = (params?.get('q') ?? '').trim();
    if (!q) return;
    didInit.current = true;
    send(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const send = (text: string) => {
    const q = text.trim();
    if (!q) return;
    setMessages((m) => [...m, { role: 'user', text: q }, { role: 'typing' }]);
    // Simulate think time, then replace the typing row with the reply.
    window.setTimeout(() => {
      const reply = routeQuery(q);
      setMessages((m) => {
        const next = m.filter((x) => x.role !== 'typing');
        return [...next, { role: 'bot', reply }];
      });
    }, 850);
  };

  const autoGrow = () => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  };

  const submit = () => {
    if (!draft.trim()) return;
    send(draft);
    setDraft('');
    requestAnimationFrame(autoGrow);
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
          <button className="chat-reset" onClick={() => router.push('/')}>
            ↺ Start over
          </button>
        </header>

        <div className="messages">
          {messages.map((m, i) => {
            if (m.role === 'typing') {
              return (
                <div className="msg bot" key={i}>
                  <div className="msg-role"><span className="msg-role-dot" />Spectra assistant</div>
                  <div className="typing"><span /><span /><span /></div>
                </div>
              );
            }
            if (m.role === 'user') {
              return (
                <div className="msg user" key={i}>
                  <div className="msg-role"><span className="msg-role-dot" />You</div>
                  <div className="msg-body">{m.text}</div>
                </div>
              );
            }
            return (
              <div className="msg bot" key={i}>
                <div className="msg-role"><span className="msg-role-dot" />Spectra assistant</div>
                <div className="msg-body">
                  {m.reply.paras.map((p, j) => (
                    <p key={j}><RichText text={p} /></p>
                  ))}
                </div>
                {m.reply.tile && (
                  <div className="msg-artifact">
                    <div className="artifact-label"><span>{m.reply.label ?? 'Generated interface'}</span></div>
                    {renderTile(m.reply.tile)}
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
              <button className="askbar-send" onClick={submit} disabled={!draft.trim()} aria-label="Send">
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
