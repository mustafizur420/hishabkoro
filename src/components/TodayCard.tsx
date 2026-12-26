'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EN_MONTHS_BN, toBangla } from '@/lib/banglaDate';
import { bn } from '@/lib/format';
import { PRAYER_LABELS, type PrayerKey, formatTime, prayerTimes } from '@/lib/prayer';
import { DEFAULT_DISTRICT, findDistrict } from '@/data/districts';

const todayIso = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
const SHOWN: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const num = (n: number) => bn(n, 0).replace(/,/g, '');

function left(ms: number) {
  const m = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(m / 60);
  return h ? `${num(h)} ঘণ্টা ${num(m % 60)} মিনিট` : `${num(m)} মিনিট`;
}

/** হোম পেজের "আজ": বাংলা তারিখ আর ঢাকার নামাজের সময়, পরের ওয়াক্ত চিহ্নিত */
export function TodayCard({ initialIso }: { initialIso: string }) {
  const [iso, setIso] = useState(initialIso);
  const [now, setNow] = useState<number | null>(null); // প্রথম রেন্ডার সার্ভারের সঙ্গে মিলিয়ে রাখতে ঘড়ি পরে বসে

  useEffect(() => {
    const tick = () => {
      setIso(todayIso());
      setNow(Date.now());
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  const b = toBangla(iso)!;
  const [y, m, d] = iso.split('-').map(Number);
  const dhaka = findDistrict(DEFAULT_DISTRICT)!;
  const times = prayerTimes(dhaka.lat, dhaka.lon, y, m, d);
  const next = now == null ? null : SHOWN.find((k) => times[k].getTime() > now) ?? null;

  return (
    <div className="today">
      <div className="today-date">
        <p className="today-kicker">আজ {b.weekday}</p>
        <p className="today-bn">
          {num(b.day)} {b.monthName} {num(b.year)}
        </p>
        <p className="today-en">
          {num(d)} {EN_MONTHS_BN[m - 1]} {num(y)} · {b.season}কাল
        </p>
      </div>

      <div className="today-prayer">
        <p className="today-head">
          <b>ঢাকায় নামাজের সময়</b>
          <Link href="/prayer-times/">৬৪ জেলা</Link>
        </p>
        <table>
          <caption className="sr-only">আজ ঢাকায় পাঁচ ওয়াক্ত নামাজের সময়</caption>
          <tbody>
            {SHOWN.map((k) => (
              <tr key={k} className={k === next ? 'is-next' : undefined}>
                <th scope="row">{PRAYER_LABELS[k]}</th>
                <td className="today-left">{k === next && now != null ? `আর ${left(times[k].getTime() - now)}` : ''}</td>
                <td className="today-time">{formatTime(times[k])}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {now != null && !next ? <p className="today-done">আজকের ওয়াক্ত শেষ</p> : null}
      </div>

      <Link href="/bangla-date/" className="today-link">
        বাংলা তারিখ কনভার্টার
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </div>
  );
}
