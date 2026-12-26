'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { groups, tools, type Tool } from '@/data/tools';
import { bn } from '@/lib/format';
import { TodayCard } from './TodayCard';
import { ToolIcon } from './ToolIcon';

const num = (n: number) => bn(n, 0).replace(/,/g, '');

/** টুলের এক সারি: আইকন, নাম, এক লাইনের কাজ। হোম পেজ আর "আরও হিসাব" দুই জায়গাতেই এটা */
export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link href={tool.href} className="tool-row">
      <span className="tool-icon" aria-hidden="true">
        <ToolIcon href={tool.href} fallback={tool.icon} />
      </span>
      <span className="tool-text">
        <b>{tool.title}</b>
        <span>{tool.desc}</span>
      </span>
      <svg className="tool-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}

const match = (t: Tool, q: string) => `${t.title} ${t.desc} ${t.keywords}`.toLowerCase().includes(q);

/** হোম পেজ: সার্চ, সব টুল ক্যাটাগরি ধরে, আর পাশে আজকের তারিখ ও নামাজের সময় */
export function ToolDirectory({ title, lead, initialIso }: { title: string; lead: string; initialIso: string }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const shown = useMemo(() => (q ? tools.filter((t) => match(t, q)) : tools), [q]);
  const byGroup = groups.map((g) => ({ g, items: shown.filter((t) => t.group === g) })).filter((x) => x.items.length > 0);

  // "/" চাপলে সার্চে ফোকাস
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(el.tagName)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="home">
      <section className="home-intro" aria-labelledby="home-title">
        <div className="wrap home-grid">
          <div className="home-main">
            <h1 id="home-title">{title}</h1>
            <p className="lead">{lead}</p>

            <form
              className="search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (shown.length > 0 && q) router.push(shown[0].href);
              }}
            >
              <label htmlFor="tool-search" className="search-label">
                কোন হিসাব করবেন?
              </label>
              <div className="search-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
                <input
                  ref={input}
                  id="tool-search"
                  type="search"
                  autoComplete="off"
                  enterKeyHint="go"
                  value={query}
                  placeholder="যেমন: কাঠা, CGPA, বিদ্যুৎ বিল"
                  aria-describedby="search-status"
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setQuery('');
                  }}
                />
                {query ? (
                  <button type="button" className="search-clear" onClick={() => { setQuery(''); input.current?.focus(); }}>
                    মুছুন
                  </button>
                ) : (
                  <kbd className="search-kbd" aria-hidden="true">/</kbd>
                )}
              </div>
              <p id="search-status" className="search-status" aria-live="polite">
                {q ? (shown.length > 0 ? `${num(shown.length)}টি টুল মিলেছে। Enter চাপলে প্রথমটা খুলবে।` : '') : `${num(tools.length)}টি টুল, সব ফ্রি, সব বাংলায়।`}
              </p>
            </form>
          </div>

          <aside className="home-today">
            <TodayCard initialIso={initialIso} />
          </aside>

          <div className="home-tools" id="tools">
            <h2 className="sr-only">সব টুল</h2>
            {byGroup.length > 0 ? (
              <div className="groups">
                {byGroup.map(({ g, items }) => (
                  <section key={g} className="group" aria-labelledby={`g-${g}`}>
                    <h3 id={`g-${g}`} className="group-title">
                      {g}
                      <span>{num(items.length)}</span>
                    </h3>
                    <ul className="tool-list">
                      {items.map((t) => (
                        <li key={t.href}>
                          <ToolCard tool={t} />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p>
                  “{query}” দিয়ে কোনো টুল পাওয়া যায়নি। অন্য শব্দে খুঁজুন, যেমন বাংলার বদলে ইংরেজিতে।
                </p>
                <p>
                  এমন একটা হিসাব দরকার? <Link href="/contact/">কোন টুল চান জানান</Link>
                </p>
                <button type="button" className="link-btn" onClick={() => setQuery('')}>
                  সব টুল দেখুন
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="home-notes" aria-label="হিসাব সম্পর্কে">
        <div className="wrap">
          <dl className="notes">
            <div>
              <dt>অ্যাকাউন্ট লাগে না</dt>
              <dd>খুলুন, সংখ্যা দিন, উত্তর নিন। কোনো লিমিট নেই।</dd>
            </div>
            <div>
              <dt>তথ্য আপনার ফোনেই</dt>
              <dd>সব হিসাব ব্রাউজারে হয়। আয়, জমি বা নম্বর কোথাও পাঠানো হয় না।</dd>
            </div>
            <div>
              <dt>হালনাগাদ হার</dt>
              <dd>
                আয়কর <Link href="/income-tax/">আয়বর্ষ ২০২৬-২৭</Link>, বিদ্যুৎ দর <Link href="/electricity-bill/">BERC জুন ২০২৬</Link> অনুযায়ী।
              </dd>
            </div>
          </dl>
          <p className="request-line">
            আপনার দরকারি হিসাবটা এখানে নেই? <Link href="/contact/">টুলের অনুরোধ করুন</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
