'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { localToday, PlaceSearch, type PlaceHit } from '@/components/BirthFields';
import { BirthForm, STORAGE_KEY } from '@/components/BirthForm';
import { DayAlerts } from '@/components/DayAlerts';
import { NextTara } from '@/components/NextTara';
import { addDays, DayLimbs, DayNav, TimeList, Timeline, useDayTitle, useTimeRows } from '@/components/PanchangView';
import { fmtClock, ProfileSwitcher } from '@/components/ProfilesManager';
import { SampleChart } from '@/components/SampleChart';
import { profilePlace, useAccount } from '@/lib/account-client';
import type { StoredChart } from '@/lib/chart-types';
import { currentPeriod, followingPeriod, partWhen, periodVerdict, runningDay, shownWindow, taraPeriods, tarasAround, windowNow, type TaraPeriod } from '@/lib/day-window';
import { fmtDate, ordinal } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { SET } from '@/lib/i18n/ui-settings';
import { ROUTES } from '@/lib/routes';
import { useClock, useSettings, zoneOffset } from '@/lib/settings-client';
import type { Panchang } from '@/lib/panchang-types';
import type { ChandraFacts, DayReading, Quality, TodayPayload, Verdict } from '@/lib/today-types';

export type Birth = { name?: string; date: string; time: string; placeId: number; fold: 0 | 1 | null; place: PlaceHit };

export function readBirth(): Birth | 'missing' | 'old' {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return 'missing';
    return birthFrom(JSON.parse(raw) as StoredChart);
  } catch {
    return 'missing';
  }
}

export function birthFrom(chart: StoredChart): Birth | 'old' {
  const b = chart?.birth;
  if (!b?.placeId) return 'old';
  return {
    name: b.name, date: b.date, time: b.time, placeId: b.placeId, fold: b.fold ?? null,
    place: { id: b.placeId, label: b.place, lat: b.lat, lon: b.lon, tz: b.zone },
  };
}

export function TodayView() {
  const { t, a } = useI18n();
  const { me, active } = useAccount();
  const { settings, ready, update: updateSettings } = useSettings();
  const [guest, setGuest] = useState<Birth | 'missing' | 'old' | null>(null);
  // A saved profile (signed in) wins over details typed in this tab.
  const profileBirth = useMemo<Birth | null>(() => active && {
    date: active.date, time: active.time, placeId: active.placeId, fold: active.fold, place: profilePlace(active),
  }, [active]);
  const birth = profileBirth ?? (me ? 'missing' : guest);
  const [city, setCity] = useState<PlaceHit | null>(null);
  const [day, setDay] = useState('');
  /** On until the visitor picks a day: the page then follows the panchangam day, which runs from sunrise to sunrise. */
  const [follow, setFollow] = useState(true);
  const [data, setData] = useState<TodayPayload | null>(null);
  /** The next day's reading, for the Next box in Why; `of` is the reading it follows. */
  const [following, setFollowing] = useState<{ of: TodayPayload; next: TodayPayload } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(0);
  /** Guest only: the birth form is open, empty ('new') or filled with the current details ('edit'). */
  const [editing, setEditing] = useState<'new' | 'edit' | null>(null);

  useEffect(() => {
    if (!ready) return;
    const b = readBirth();
    setGuest(b);
    // The home city from Settings (D27), else the birth city.
    setCity(settings.homePlace ?? (active ? profilePlace(active) : typeof b === 'object' ? b.place : null));
    setDay(localToday());
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
    // Runs once, when this browser's settings have been read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    if (!birth || typeof birth !== 'object' || !city || !day) return;
    const ctl = new AbortController();
    setLoading(true);
    setError('');
    fetch('/api/today', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        birth: { date: birth.date, time: birth.time, placeId: birth.placeId, fold: birth.fold },
        day,
        cityId: city.id,
      }),
      signal: ctl.signal,
    })
      .then(async (res) => {
        const body = (await res.json()) as TodayPayload & { message?: string };
        if (!res.ok) throw new Error(body.message ?? 'The reading could not be computed.');
        setData(body);
      })
      .catch((e: unknown) => {
        if ((e as Error).name === 'AbortError') return;
        setData(null);
        setError((e as Error).message || 'Network problem. Please try again.');
      })
      .finally(() => { if (!ctl.signal.aborted) setLoading(false); });
    return () => ctl.abort();
  }, [birth, city, day]);

  // The device's date is only a first guess: between midnight and sunrise the day before is still running.
  const running = follow && data && data.response.panchang.date === day ? runningDay(data.response.panchang, now) : day;
  useEffect(() => {
    if (running !== day) setDay(running);
  }, [running, day]);

  // While the day's last tara is running, the next one belongs to the next day's reading.
  const wantsNext = useMemo(() => {
    if (!data || loading) return false;
    const { reading, panchang } = data.response;
    const periods = taraPeriods(reading, panchang);
    return periods.length > 0 && currentPeriod(reading, periods, now) === periods.length - 1;
  }, [data, loading, now]);

  useEffect(() => {
    if (!wantsNext || !data || !birth || typeof birth !== 'object') return;
    const ctl = new AbortController();
    fetch('/api/today', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        birth: { date: birth.date, time: birth.time, placeId: birth.placeId, fold: birth.fold },
        day: addDays(data.response.panchang.date, 1),
        cityId: data.place.id,
      }),
      signal: ctl.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<TodayPayload>) : Promise.reject(new Error('today'))))
      .then((next) => setFollowing({ of: data, next }))
      .catch(() => {}); // the "Next tara" line stays in its place
    return () => ctl.abort();
    // `data` changes whenever the birth details do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsNext, data]);

  function chooseCity(p: PlaceHit | null) {
    if (!p) return;
    setCity(p);
    void updateSettings({ homePlace: p });
  }

  if (birth === null) return <p className="muted">{t.common.loading}</p>;
  if (me && !active) {
    return (
      <div className="notice">
        <p>{a.profiles.noProfileYet}</p>
        <Link className="cta" href={ROUTES.profiles.path}>{a.profiles.addFirst}</Link>
      </div>
    );
  }
  // Guest: details typed here replace the ones kept in this browser tab.
  function applyDetails(chart: StoredChart) {
    const b = birthFrom(chart);
    if (typeof b === 'object') {
      setGuest(b);
      setEditing(null);
      // A first-time visitor has no city yet: use the birth city until they pick another.
      if (!city) setCity(b.place);
      window.scrollTo(0, 0);
    }
  }
  if (birth === 'missing' || birth === 'old' || editing) {
    const current = typeof birth === 'object' && editing === 'edit' ? birth : null;
    return (
      <div className="form-beside">
        <div className="panel">
          <h2>{editing === 'new' ? a.profiles.anotherPerson : editing === 'edit' ? a.profiles.editDetails : t.today.enterBirth}</h2>
          {!editing && <p className="muted">{birth === 'old' ? t.today.enterAgain : t.today.enterFirst}</p>}
          <BirthForm key={editing ?? 'first'} onSaved={applyDetails} submitLabel={a.profiles.showReading}
            initial={current ? { name: current.name, date: current.date, time: current.time, place: current.place } : undefined} />
          {editing && <button type="button" className="secondary" onClick={() => setEditing(null)}>{a.profiles.cancel}</button>}
          <p className="hint">{a.profiles.guestNote} <Link href="/signup">{a.nav.signUp}</Link> · <Link href="/login?next=/today">{a.nav.signIn}</Link></p>
        </div>
        <SampleChart />
      </div>
    );
  }

  const shown = data && running === day && data.response.panchang.date === day && data.place.id === city?.id ? data : null;
  return (
    <div className="panchang today">
      {active ? (
        <ProfileSwitcher label={a.profiles.readingFor} />
      ) : (
        <div className="profile-switcher guest-birth">
          <p><b>{a.profiles.readingFor}:</b> {birth.name ? <><b>{birth.name}</b>, </> : null}{fmtDate(birth.date)} · {fmtClock(birth.time)} · {birth.place.label}</p>
          <div className="guest-actions">
            <button type="button" className="link-button" onClick={() => setEditing('edit')}>{a.profiles.editDetails}</button>
            <button type="button" className="link-button" onClick={() => setEditing('new')}>{a.profiles.anotherPerson}</button>
          </div>
        </div>
      )}
      <div className="panchang-controls">
        {city && <PlaceSearch key={city.id} place={city} onChange={chooseCity} label={t.today.whereToday} />}
        <DayNav day={day} min={birth.date}
          setDay={(d) => { setFollow(false); setDay(d); }}
          onToday={() => { if (!follow) { setFollow(true); setNow(Date.now()); setDay(localToday()); } }} />
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {shown && <Reading payload={shown} following={following?.of === shown ? following.next : null} now={now} dim={loading} birthDate={birth.date} />}
      {loading && !shown && <p className="muted">{t.today.readingDay}</p>}
      {!me && shown && (
        <div className="save-nudge">
          <p>{a.profiles.saveNudge}</p>
          <Link className="pill primary" href="/signup">{a.nav.signUp}</Link>
        </div>
      )}
    </div>
  );
}

function Reading({ payload, following, now, dim, birthDate }: { payload: TodayPayload; following: TodayPayload | null; now: number; dim: boolean; birthDate: string }) {
  const { clock, zone } = useClock();
  const { t, locale, name, rasi, graha } = useI18n();
  const title = useDayTitle();
  const { reading: r, panchang: p } = payload.response;
  const { avoidRows, goodRows } = useTimeRows(p);
  const d = p.date;
  const isToday = Date.parse(p.sun.sunrise) <= now && now < Date.parse(p.sun.next_sunrise);
  const nowWindow = windowNow(r, now);
  const main = shownWindow(r, now);
  const periods = taraPeriods(r, p);
  const current = currentPeriod(r, periods, now);
  const after = following && current >= 0 && current === periods.length - 1
    ? followingPeriod(periods[current], taraPeriods(following.response.reading, following.response.panchang)) : undefined;
  // The verdict holds for the whole tara when all its parts agree.
  const around = periods.find((x) => x.parts.some((q) => q.start === main.start));
  const span = around && periodVerdict(around) ? around : main;
  const v = t.today.verdict[main.verdict];
  const until = (iso: string) => t.today.untilT(fmtDate(iso));

  return (
    <article className={dim ? 'panchang-day dim' : 'panchang-day'} aria-busy={dim}>
      <header className="panchang-head">
        <h2>{title(p)}</h2>
        <p className="muted">
          {t.today.birthLine(name('nakshatra', r.janma.nakshatra), r.janma.pada, rasi(r.janma.rasi), payload.place.label)}
          {zone && zone !== p.place.zone && <> · {SET[locale].shownIn(zone, zoneOffset(zone, Date.parse(p.sun.sunrise)))} <Link href="/settings">{SET[locale].change}</Link></>}
        </p>
      </header>

      {isToday && d !== localToday() && <p className="muted">{t.today.sunriseNote(fmtDate(d), clock(p.sun.next_sunrise, ''))}</p>}

      <section className={`verdict-card ${main.verdict}`}>
        <p className="verdict-title">{v.title}</p>
        <p>{v.line}</p>
        {r.windows.length > 1 && (
          <p className="small muted">
            {nowWindow
              ? <>{clock(span.start, '')} – {clock(span.end, '')} <span className="badge">{t.common.now}</span></>
              : t.today.basedOn(`${clock(span.start, '')} – ${clock(span.end, '')}`)}
          </p>
        )}
      </section>

      {r.chandrashtamam_today && (
        <div className="notice">
          <p><b>{t.today.chandrashtamam}</b></p>
          <p lang="en" className="small">The Moon passes the 8th sign from your Moon sign. Families usually avoid new
            beginnings, travel starts and important talks in this period.</p>
        </div>
      )}

      {isToday && <DayAlerts payload={payload} />}

      <section>
        <h2>{t.panch.limbs}</h2>
        <div className="table-wrap"><DayLimbs p={p} /></div>
        <p className="small"><Link href={ROUTES.panchangam.path}>{t.nav.panchangam} →</Link></p>
      </section>

      <TaraSection r={r} periods={periods} stars={p.nakshatra} day={d} now={now} />

      <section>
        <h2>{t.today.why}</h2>
        <div className="windows">
          {periods.map((x, i) => (
            <TaraCard key={x.start} x={x} first={i === 0}
              state={current < 0 ? undefined : i === current ? 'now' : i === current + 1 ? 'next' : undefined} />
          ))}
          {after && <TaraCard x={after} first={false} state="next" />}
        </div>
        {!after && <NextTara r={r} periods={periods} now={now} />}
      </section>

      <Timeline p={p} now={isToday ? now : null} />
      <section className="two-col">
        <div>
          <h2>{t.panch.timesToAvoid}</h2>
          <TimeList rows={avoidRows} day={d} now={isToday ? now : null} kind="bad" />
        </div>
        <div>
          <h2>{t.panch.goodTimes}</h2>
          <TimeList rows={goodRows} day={d} now={isToday ? now : null} kind="good" />
        </div>
      </section>

      {r.dasa && (
        <section>
          <h2>{t.today.dasaNow}</h2>
          <ul className="checks">
            <li className="neutral"><b>{t.today.maha}:</b> {graha(r.dasa.maha.lord)} · {until(r.dasa.maha.end)}</li>
            <li className="neutral"><b>{t.today.antar}:</b> {graha(r.dasa.antar.lord)} · {until(r.dasa.antar.end)}
              {r.next_antar && <span className="muted"> · {t.today.then} {graha(r.next_antar.lord)}</span>}</li>
            {r.dasa.pratyantara && (
              <li className="neutral"><b>{t.today.pratyantara}:</b> {graha(r.dasa.pratyantara.lord)} · {until(r.dasa.pratyantara.end)}</li>
            )}
          </ul>
        </section>
      )}

      <section>
        <h2>{t.today.slowPlanets}</h2>
        {r.gochara.shani_status && r.gochara.shani_status !== 'None' && (
          <p className="notice" lang="en"><b>{r.gochara.shani_status}</b> is running: Shani is {ordinal(r.gochara.Shani.house_from_janma_rasi)} from
            your Moon sign. Expect slower results and more effort; steady routine helps.</p>
        )}
        <ul className="plain">
          {(['Shani', 'Guruvu', 'Rahuvu', 'Ketuvu'] as const).map((g) => (
            <li key={g}>
              <b>{graha(g)}</b> · {rasi(r.gochara[g].rasi)}{r.gochara[g].vakram ? ` (${t.today.vakri})` : ''} ·{' '}
              {t.today.fromMoonSign(r.gochara[g].house_from_janma_rasi)}
            </li>
          ))}
        </ul>
        <p className="hint">
          <Link href={ROUTES.chart.path}>{t.nav.chart} →</Link>
        </p>
      </section>

      <section className="method">
        <h2>{t.today.howWorked}</h2>
        <p lang="en">
          Tarabalam counts from your birth star to the day&apos;s star: Sampat, Kshema, Sadhana, Mitra and Parama Mitra
          are good; Vipat, Pratyak and Naidhana are not; Janma (your own star, the 10th and the 19th) is mixed. Chandrabalam counts from your
          Moon sign to the day&apos;s Moon sign: 1st, 3rd, 6th, 7th, 10th and 11th are good; 8th is Chandrashtamam.
          The day runs from sunrise to the next sunrise in your city. Born {fmtDate(birthDate)}; your details stay in
          this browser tab only.
        </p>
      </section>
    </article>
  );
}

/** Chip colour for a tara or chandra quality; neutral and weak use the default (mixed) colour. */
const CHIP: Record<Quality, string> = { good: 'good', bad: 'careful', neutral: '', weak: '' };

/**
 * The tara running now in plain words, how it was counted, and a guide to all nine. Above it: the
 * past, current and next tara with their hours. Other days list their own taras and open on the one
 * covering most daylight.
 */
function TaraSection({ r, periods, stars, day, now }: { r: DayReading; periods: TaraPeriod[]; stars: Panchang['nakshatra']; day: string; now: number }) {
  const { clock } = useClock();
  const { t, locale, name } = useI18n();
  const main = shownWindow(r, now);
  const live = windowNow(r, now) !== undefined;
  const steps = tarasAround(r, stars, now);
  // Always with the date (owner request 2026-12-24): these times often cross midnight.
  const dated = (iso: string) => clock(iso, '');
  const guide = r.tara_guide ?? [];
  const g = guide[main.tara.number - 1];
  const taraName = (n: string) => name('tara', n);
  return (
    <section>
      <h2>{t.today.taraToday}</h2>
      {steps ? (
        <ol className="tara-day">
          {steps.map((x) => (
            <li key={x.state} className={x.state}>
              <span className="tara-step">{x.state === 'now' ? <span className="badge">{t.common.now}</span> : t.today.taraStep[x.state]}</span>
              <b>{taraName(x.name)}</b>
              <span className={`chip ${CHIP[x.quality]}`}>{t.today.quality[x.quality]}</span>
              <span className="tara-when small muted">
                {x.start && x.end ? `${dated(x.start)} – ${dated(x.end)}`
                  : x.start ? t.today.fromT(dated(x.start))
                  : t.today.untilT(dated(x.end!))}
              </span>
            </li>
          ))}
        </ol>
      ) : periods.length > 1 && (
        <ol className="tara-day">
          {periods.map((p, i) => (
            <li key={p.start}>
              <b>{taraName(p.tara.name)}</b>
              <span className={`chip ${CHIP[p.tara.quality]}`}>{t.today.quality[p.tara.quality]}</span>
              <span className="tara-when small muted">
                {i === 0 ? t.today.untilT(dated(p.end))
                  : `${dated(p.start)} – ${dated(p.end)}`}
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className={`tara-card ${CHIP[main.tara.quality]}`}>
        <p className="window-head">
          <b className="tara-name">{taraName(main.tara.name)}</b>
          {locale === 'en' && g && <span className="muted">“{g.meaning}”</span>}
          <span className="muted small">· {t.today.taraNumber(main.tara.number)}</span>
          <span className={`chip ${CHIP[main.tara.quality]}`}>{t.today.quality[main.tara.quality]}</span>
        </p>
        <p className="small muted">
          {t.today.howCounted(name('nakshatra', r.janma.nakshatra), name('nakshatra', main.moon_nakshatra),
            main.tara.count, main.tara.number, taraName(main.tara.name))}
        </p>
        {g && (
          <>
            <p lang="en">{g.about}</p>
            <ul className="plain small">
              <li><b>{t.today.goodFor}:</b> <span lang="en">{g.good_for}</span></li>
              {g.go_easy_on && <li><b>{t.today.goEasy}:</b> <span lang="en">{g.go_easy_on}</span></li>}
            </ul>
          </>
        )}
      </div>

      {guide.length > 0 && (
        <details className="tara-guide" open>
          <summary>{t.today.guideTitle}</summary>
          <p className="hint">{t.today.guideIntro}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th className="num">#</th><th>{t.today.guideCol.tara}</th><th>{t.today.guideCol.counts}</th>
                  <th>{t.today.guideCol.nature}</th><th>{t.today.guideCol.simple}</th>
                </tr>
              </thead>
              <tbody>
                {guide.map((x, i) => (
                  <tr key={x.name} className={i + 1 === main.tara.number ? 'current' : undefined}>
                    <td className="num">{i + 1}</td>
                    <td>
                      <b>{taraName(x.name)}</b>
                      {i + 1 === main.tara.number && <span className="badge">{live && periods.length > 1 ? t.common.now : t.common.today}</span>}
                      <div className="muted small" lang="en">{x.meaning}</div>
                    </td>
                    <td className="small">{[i + 1, i + 10, i + 19].join(', ')}</td>
                    <td><span className={`chip ${CHIP[x.quality]}`}>{t.today.quality[x.quality]}</span></td>
                    <td className="small" lang="en">{x.about}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One tara of the day. A change of the Moon's sign inside it is listed under Chandrabalam. */
function TaraCard({ x, first, state }: { x: TaraPeriod; first: boolean; state?: 'now' | 'next' }) {
  const { clock } = useClock();
  const dated = (iso: string) => clock(iso, ''); // always with the date, as in the tara boxes
  const { t, locale, name, rasi } = useI18n();
  const verdict = periodVerdict(x);
  const chip = (v: Verdict) => <span className={`chip ${v}`}>{t.today.verdict[v].title}</span>;
  const said = (c: ChandraFacts) => locale === 'en' ? c.note : `${t.today.fromMoonSign(c.house)} · ${t.today.quality[c.quality]}`;
  const parts = x.parts.map((p, i) => ({ ...p, when: partWhen(x, i, dated, t.today) }));
  return (
    <div className={`window ${verdict ?? ''} ${state === 'next' ? 'next' : ''}`}>
      <p className="window-head">
        <b>{first ? t.today.untilT(dated(x.end)) : `${dated(x.start)} – ${dated(x.end)}`}</b>
        {state === 'now' && <span className="badge">{t.common.now}</span>}
        {state === 'next' && <span className="badge soft">{t.today.taraStep.next}</span>}
        {verdict && chip(verdict)}
      </p>
      <p className="small muted">{t.today.moonIn}: {name('nakshatra', x.moon_nakshatra)}, {parts.map((p) => rasi(p.moon_rasi)).join(' → ')}</p>
      <ul className="plain small">
        <li><b>{t.today.tarabalam}:</b> {locale === 'en'
          ? <>{x.tara.name}, the {ordinal(x.tara.count)} star from yours. {sentence(x.tara.note.replace(/^[^:]+tara: /, ''))}</>
          : <>{name('tara', x.tara.name)} ({x.tara.count}) · {t.today.quality[x.tara.quality]}</>}</li>
        <li><b>{t.today.chandrabalam}:</b>{!parts[0].when ? <> {said(parts[0].chandra)}</> : (
          <ul className="chandra-parts">
            {parts.map((p) => (
              <li key={p.start}><b>{p.when}:</b> {said(p.chandra)} {!verdict && chip(p.verdict)}</li>
            ))}
          </ul>
        )}</li>
      </ul>
    </div>
  );
}
