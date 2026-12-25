'use client';

import { useEffect, useState } from 'react';

import { localToday } from '@/components/BirthFields';
import { NextTara } from '@/components/NextTara';
import { profilePlace } from '@/lib/account-client';
import { partWhen, runningDay, shownWindow, taraPeriods, windowNow, type TaraPeriod } from '@/lib/day-window';
import { fmtDate } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import type { Profile } from '@/lib/profile-types';
import { useClock, useSettings } from '@/lib/settings-client';
import type { DayReading, DayWindow, Quality, TodayPayload } from '@/lib/today-types';

const CHIP: Record<Quality, string> = { good: 'good', bad: 'careful', neutral: '', weak: '' };

/** Signed-in home: the account owner's day in short. The full reading is on Your Day Today. */
export function MyDay({ profile }: { profile: Profile }) {
  const { t, locale, name, rasi } = useI18n();
  const { settings, ready } = useSettings();
  const { clock } = useClock();
  const [data, setData] = useState<TodayPayload | null>(null);
  const [failed, setFailed] = useState(false);
  const { date, time, placeId, fold } = profile;
  const cityId = ready ? (settings.homePlace ?? profilePlace(profile)).id : null;

  useEffect(() => {
    if (!cityId) return;
    const ctl = new AbortController();
    setData(null);
    setFailed(false);
    const read = async (day: string) => {
      const res = await fetch('/api/today', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ birth: { date, time, placeId, fold }, day, cityId }),
        signal: ctl.signal,
      });
      if (!res.ok) throw new Error('today');
      return (await res.json()) as TodayPayload;
    };
    read(localToday())
      .then((first) => {
        // Between midnight and sunrise the day before is still running.
        const p = first.response.panchang;
        const day = runningDay(p, Date.now());
        return day === p.date ? first : read(day);
      })
      .then(setData)
      .catch(() => { if (!ctl.signal.aborted) setFailed(true); });
    return () => ctl.abort();
  }, [date, time, placeId, fold, cityId]);

  if (failed) return null; // the greeting and the button to the full page are still there
  if (!data) return <div className="my-day waiting" role="status"><span className="sr-only">{t.today.readingDay}</span></div>;

  const r = data.response.reading;
  const main = shownWindow(r, Date.now());
  const periods = taraPeriods(r, data.response.panchang);
  const v = t.today.verdict[main.verdict];
  const p = data.response.panchang;
  // The engine writes this line in English only. It is about the tara alone, so it stands in that tara's box.
  const goodFor = locale === 'en' ? r.tara_guide?.[main.tara.number - 1]?.good_for : undefined;
  return (
    <div className={`my-day ${main.verdict}`}>
      <p className="my-day-title">{v.title}</p>
      <p className="my-day-line">{v.line}</p>
      <dl>
        <div>
          <dt>{t.chart.janmaNak}</dt>
          <dd>{name('nakshatra', r.janma.nakshatra)}, {r.janma.pada}</dd>
          <dd className="sub">{rasi(r.janma.rasi)}</dd>
        </div>
        <div>
          <dt>{t.today.taraToday}</dt>
          <dd>{name('tara', main.tara.name)}</dd>
          <dd><span className={`chip ${CHIP[main.tara.quality]}`}>{t.today.quality[main.tara.quality]}</span></dd>
        </div>
        {r.dasa && (
          <div>
            <dt>{t.today.dasaNow}</dt>
            <dd>{name('graha', r.dasa.maha.lord)} / {name('graha', r.dasa.antar.lord)}</dd>
            <dd className="sub">{t.today.untilT(fmtDate(r.dasa.antar.end))}</dd>
          </div>
        )}
      </dl>
      {p.date !== localToday() && <p className="small muted day-note">{t.today.sunriseNote(fmtDate(p.date), clock(p.sun.next_sunrise, ''))}</p>}
      <WhyToday r={r} periods={periods} main={main} goodFor={goodFor} clock={clock} />
      <NextTara r={r} periods={periods} now={Date.now()} />
      {r.chandrashtamam_today && <p className="my-day-good"><b>{t.today.chandrashtamam}</b></p>}
    </div>
  );
}

/**
 * The "why" in short (owner request 2026-12-20): one box per tara of the day, with Tarabalam and
 * Chandrabalam. When the Moon changes sign inside a tara, each Chandrabalam is listed with its time.
 */
function WhyToday({ r, periods, main, goodFor, clock }: { r: DayReading; periods: TaraPeriod[]; main: DayWindow; goodFor?: string; clock: (iso: string, day: string) => string }) {
  const { t, name } = useI18n();
  const at = (iso: string) => clock(iso, ''); // always with the date, as on Your Day Today
  const live = windowNow(r, Date.now());
  return (
    <ul className="my-day-why">
      {periods.map((x, i) => {
        const current = !!live && x.parts.some((p) => p.start === live.start);
        return (
          <li key={x.start} className={current ? 'current' : undefined}>
            <b className="when">{i === 0 ? t.today.untilT(at(x.end)) : `${at(x.start)} – ${at(x.end)}`}
              {current && <span className="badge">{t.common.now}</span>}</b>
            <span><span className="muted">{t.today.tarabalam}:</span> {name('tara', x.tara.name)}{' '}
              <span className={`chip ${CHIP[x.tara.quality]}`}>{t.today.quality[x.tara.quality]}</span></span>
            {x.parts.map((p, j) => {
              const when = partWhen(x, j, at, t.today);
              return (
                <span key={p.start}><span className="muted">{t.today.chandrabalam}{when && <> · {when}</>}:</span> {t.today.fromMoonSign(p.chandra.house)}{' '}
                  <span className={`chip ${CHIP[p.chandra.quality]}`}>{p.chandra.chandrashtamam ? t.today.chandrashtamam : t.today.quality[p.chandra.quality]}</span></span>
              );
            })}
            {goodFor && x.parts.some((p) => p.start === main.start)
              && <span><span className="muted">{t.today.goodFor}:</span> {goodFor}</span>}
          </li>
        );
      })}
    </ul>
  );
}
