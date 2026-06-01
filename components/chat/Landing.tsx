'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const SUGGEST = [
  "What's still available?",
  'Price for a 1,980 sq ft home',
  "What's in the clubhouse?",
  'How far is HITEC City?',
];

export default function Landing() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    taRef.current?.focus();
  }, []);

  const autoGrow = () => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  };

  const go = (q?: string) => {
    const query = (q ?? value).trim();
    if (!query) return;
    router.push(`/chat?${new URLSearchParams({ q: query }).toString()}`);
  };

  return (
    <div className="app">
      <div className="grain" />
      <div className="landing">
        <header className="topbar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="logo-chip"><img src="/spectra/spectra-logo.webp" alt="ASBL Spectra" /></span>
          <nav className="topbar-right">
            <a onClick={() => go("What's still available?")} style={{ cursor: 'pointer' }}>Live availability</a>
            <a onClick={() => go("I'd like to book a site visit")} style={{ cursor: 'pointer' }}>Book a visit</a>
          </nav>
        </header>

        <main className="landing-center">
          <div className="source-pill">
            <span className="source-pill-dot" />
            Ready to move in · ~94% sold
          </div>

          <h1 className="big-wordmark">
            Ask Spectra <em>anything.</em>
          </h1>
          <p className="tagline">
            Ready-to-move 3 BHK · Financial District, Gachibowli · Handover from Dec 2025
          </p>

          <div className="askbar-wrap">
            <div className="askbar">
              <textarea
                ref={taRef}
                className="askbar-input"
                rows={1}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  autoGrow();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    go();
                  }
                }}
                placeholder="Ask about price, plans, specifications, location, availability…"
              />
              <button
                className="askbar-send"
                onClick={() => go()}
                disabled={!value.trim()}
                aria-label="Send"
              >
                <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>

            <div className="suggest-row">
              {SUGGEST.map((s) => (
                <button key={s} className="suggest" onClick={() => go(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </main>

        <footer className="landing-footer">
          <span>1,158 homes · ~94% sold · ready to move in</span>
          <span className="mono">TS RERA P02400003071</span>
        </footer>
      </div>
    </div>
  );
}
