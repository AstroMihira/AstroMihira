'use client';

import { useState, type ReactNode } from 'react';

import { useI18n } from '@/lib/i18n/client';
import { INTL_TAG } from '@/lib/i18n';
import { CALENDAR } from '@/lib/i18n/ui-calendar';

/** good: green. some: amber, for two or more people only. bad: red. */
export type DayKind = 'good' | 'some' | 'bad';
/** Colour is never the only sign: each kind also has a symbol. */
const MARK: Record<DayKind, string> = { good: '✓', some: '~', bad: '✕' };

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const isoOf = (d: Date) => d.toISOString().slice(0, 10);
const addMonths = (month: string, n: number) => {
  const d = utc(`${month}-01`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return isoOf(d).slice(0, 7);
};

/** One month at a time (weeks start on Sunday); a tapped day shows `detail` beside the grid (decision D41). */
export function GoodCalendar({ kinds, many = false, detail }: {
  kinds: Map<string, DayKind>; many?: boolean; detail: (date: string) => ReactNode;
}) {
  const { locale, longDate } = useI18n();
  const c = CALENDAR[locale];
  const [picked, setPicked] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);

  const dates = [...kinds.keys()].sort();
  if (!dates.length) return null;
  const [first, last] = [dates[0].slice(0, 7), dates[dates.length - 1].slice(0, 7)];
  // A new search can drop the picked day or month: fall back to the first good day.
  const day = picked && kinds.has(picked) ? picked : dates.find((d) => kinds.get(d) === 'good') ?? dates[0];
  const month = shown && shown >= first && shown <= last ? shown : day.slice(0, 7);

  const start = utc(`${month}-01`);
  const length = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
  const label: Record<DayKind, string> = { good: many ? c.goodAll : c.good, some: c.some, bad: c.bad };
  const legend: DayKind[] = many ? ['good', 'some', 'bad'] : ['good', 'bad'];
  const tag = INTL_TAG[locale];
  // 2023-01-01 was a Sunday.
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2023, 0, 1 + i)));

  return (
    <section className="good-cal">
      <h2>{c.title}</h2>
      <p className="small muted">{c.hint}</p>
      <ul className="cal-legend">
        {legend.map((k) => <li key={k}><span className={`cal-key ${k}`} aria-hidden="true">{MARK[k]}</span> {label[k]}</li>)}
      </ul>
      <div className="cal-body">
        <div>
          <div className="cal-head">
            <button type="button" className="pill" aria-label={c.previous} disabled={month <= first} onClick={() => setShown(addMonths(month, -1))}>‹</button>
            <h3 aria-live="polite">{start.toLocaleDateString(tag, { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h3>
            <button type="button" className="pill" aria-label={c.next} disabled={month >= last} onClick={() => setShown(addMonths(month, 1))}>›</button>
          </div>
          <div className="cal-grid">
            {weekdays.map((d, i) => (
              <span key={i} className="cal-wd" aria-hidden="true">{d.toLocaleDateString(tag, { weekday: 'short', timeZone: 'UTC' })}</span>
            ))}
            {Array.from({ length }, (_, i) => {
              const iso = `${month}-${String(i + 1).padStart(2, '0')}`;
              const kind = kinds.get(iso);
              const place = i === 0 ? { gridColumnStart: start.getUTCDay() + 1 } : undefined;
              if (!kind) return <span key={iso} className="cal-day off" style={place}>{i + 1}</span>;
              return (
                <button key={iso} type="button" className={`cal-day ${kind}`} style={place} aria-pressed={iso === day}
                  aria-label={`${longDate(iso)}: ${label[kind]}`} onClick={() => { setPicked(iso); setShown(month); }}>
                  {i + 1}<span className="cal-mark" aria-hidden="true">{MARK[kind]}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="cal-detail" aria-live="polite">{detail(day)}</div>
      </div>
    </section>
  );
}

/** The detail of a day that is not good for everyone: its colour's meaning, any extra lines, and the reasons. */
export function LeftOutDay({ date, kind, many, reasons, children }: {
  date: string; kind: DayKind; many?: boolean; reasons: string[]; children?: ReactNode;
}) {
  const { locale, longDate } = useI18n();
  const c = CALENDAR[locale];
  return (
    <div className={`good-day ${kind}`}>
      <h3>{longDate(date)}</h3>
      <p><b><span aria-hidden="true">{MARK[kind]} </span>{kind === 'some' && many ? c.some : c.bad}</b></p>
      {children}
      {reasons.length > 0 && <><p className="small muted">{c.why}</p><ul>{reasons.map((x) => <li key={x}>{x}</li>)}</ul></>}
    </div>
  );
}
