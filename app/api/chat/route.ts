import { NextRequest } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { SYSTEM_PROMPT, ARTIFACT_KINDS } from '@/lib/llm/systemPrompt';
import { loadKBs } from '@/lib/llm/kbLoader';
import type { TileKind } from '@/lib/spectraEngine';

// Needs the Node runtime (fs for the KB files) and must never be cached.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
const VALID_KINDS = new Set<string>(ARTIFACT_KINDS);

interface HistoryMsg { role: 'user' | 'bot'; text: string }

function coerceHistory(input: unknown): HistoryMsg[] {
  if (!Array.isArray(input)) return [];
  const out: HistoryMsg[] = [];
  for (const x of input.slice(-20)) {
    if (!x || typeof x !== 'object') continue;
    const r = (x as { role?: unknown }).role === 'bot' ? 'bot' : 'user';
    const t = (x as { text?: unknown }).text;
    if (typeof t === 'string' && t.trim()) out.push({ role: r, text: t.trim() });
  }
  return out;
}

/** Pull the <signal>…</signal> block out (kept server-side for sales analytics). */
function extractSignal(text: string): { clean: string } {
  return { clean: text.replace(/<signal>[\s\S]*?<\/signal>/gi, '').trim() };
}

/** Pull the trailing <artifact>{…}</artifact> tag → { kind, label }. */
function extractArtifact(text: string): { clean: string; tile?: TileKind; label?: string } {
  const m = text.match(/<artifact>([\s\S]*?)<\/artifact>/i);
  if (!m) return { clean: text };
  const clean = text.replace(m[0], '').trim();
  try {
    const obj = JSON.parse(m[1].trim());
    const kind = typeof obj?.kind === 'string' ? obj.kind : 'none';
    if (VALID_KINDS.has(kind)) {
      return { clean, tile: kind as TileKind, label: typeof obj?.label === 'string' ? obj.label : undefined };
    }
  } catch {
    /* malformed tag → no tile */
  }
  return { clean };
}

/** Defensive: the UI renders plain text + **bold**, so strip any stray HTML. */
function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim();
}

function splitParas(text: string): string[] {
  return text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Gemini occasionally returns 503 UNAVAILABLE / 429 under load — retry those. */
function isTransient(err: unknown): boolean {
  const e = err as { status?: number; message?: string };
  if (e?.status === 503 || e?.status === 429) return true;
  return /UNAVAILABLE|high demand|overloaded|rate limit/i.test(e?.message || '');
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: 'GEMINI_API_KEY not configured' }, { status: 503 });
  }

  let query = '';
  let history: HistoryMsg[] = [];
  try {
    const body = await req.json();
    query = typeof body?.query === 'string' ? body.query.trim() : '';
    history = coerceHistory(body?.history);
  } catch {
    return Response.json({ error: 'invalid request' }, { status: 400 });
  }
  if (!query) return Response.json({ error: 'query is required' }, { status: 400 });

  const ai = new GoogleGenAI({ apiKey });
  const systemInstruction = `${SYSTEM_PROMPT}\n\n${loadKBs()}`;
  const today = new Date().toISOString().slice(0, 10);

  const contents = [
    ...history.map((m) => ({
      role: m.role === 'bot' ? ('model' as const) : ('user' as const),
      parts: [{ text: m.text }],
    })),
    { role: 'user' as const, parts: [{ text: `[TODAY: ${today}]\n${query}` }] },
  ];

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      // Guard the controller — if the client disconnects mid-stream, enqueue
      // throws "Controller is already closed"; track state and swallow it.
      let closed = false;
      const send = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          closed = true;
        }
      };
      const close = () => {
        if (closed) return;
        closed = true;
        try { controller.close(); } catch { /* already closed */ }
      };

      const config = {
        systemInstruction,
        temperature: 0.4,
        maxOutputTokens: 1400,
        // Google Search grounding for competitor / ASBL lookups not in the KBs.
        tools: [{ googleSearch: {} }],
      };

      let full = '';
      try {
        // Retry transient 503/429 — but only before any text has been sent, so
        // we never duplicate partial output.
        const maxAttempts = 3;
        for (let attempt = 1; ; attempt++) {
          try {
            const result = await ai.models.generateContentStream({ model: MODEL, contents, config });
            for await (const chunk of result) {
              if (closed) return;
              const t = chunk.text;
              if (t) {
                full += t;
                send('text', { chunk: t });
              }
            }
            break; // completed
          } catch (err) {
            if (isTransient(err) && full === '' && attempt < maxAttempts) {
              await sleep(500 * attempt);
              continue;
            }
            throw err;
          }
        }

        // Parse the trailing tags from the complete text, then deliver the
        // authoritative clean prose + tile so the client can replace the
        // streamed (tag-bearing) buffer.
        const noSignal = extractSignal(full).clean;
        const { clean, tile, label } = extractArtifact(noSignal);
        send('final', { paras: splitParas(stripHtml(clean)), tile, label });
        close();
      } catch (err) {
        console.error('[api/chat] error:', err);
        send('error', {
          message: isTransient(err)
            ? 'The assistant is briefly busy — please try again.'
            : (err as Error).message || 'LLM request failed',
        });
        close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
