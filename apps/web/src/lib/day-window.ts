import type { Panchang } from './panchang-types';
import type { DayReading, DayWindow, Quality, Verdict } from './today-types';

/**
 * The panchangam day running at `now`, judged from the panchangam `p` of a day next to it. A day runs from
 * sunrise to sunrise, so after midnight it is still the day before.
 */
export function runningDay(p: Pick<Panchang, 'date' | 'sun'>, now: number): string {
  const step = now < Date.parse(p.sun.sunrise) ? -1 : now >= Date.parse(p.sun.next_sunrise) ? 1 : 0;
  return new Date(Date.parse(`${p.date}T00:00:00Z`) + step * 86_400_000).toISOString().slice(0, 10);
}

/** The part of the day running at `now`; undefined when `now` is outside this panchangam day. */
export function windowNow(r: DayReading, now: number): DayWindow | undefined {
  return r.windows.find((w) => Date.parse(w.start) <= now && now < Date.parse(w.end));
}

/** The window a summary describes: the one running now, else (another day) the one covering most daylight. */
export function shownWindow(r: DayReading, now: number): DayWindow {
  return windowNow(r, now) ?? r.windows.find((w) => w.start === r.headline.window_start) ?? r.windows[0];
}

/** A stretch with one Chandrabalam inside a tara period. */
export type ChandraPart = Pick<DayWindow, 'start' | 'end' | 'moon_rasi' | 'chandra' | 'verdict'>;
export type TaraPeriod = Pick<DayWindow, 'start' | 'end' | 'moon_nakshatra' | 'tara'> & { parts: ChandraPart[] };

/**
 * The day's taras in order, each with the Chandrabalam parts inside it (the Moon can change sign while
 * its star stays). The engine's windows stop at the next sunrise; the last tara and its last part are
 * given their real ends from the panchangam, so they agree with the star's own times.
 */
export function taraPeriods(r: DayReading, p: Pick<Panchang, 'nakshatra' | 'moon_rasi'>): TaraPeriod[] {
  const out: TaraPeriod[] = [];
  for (const { start, end, moon_nakshatra, moon_rasi, tara, chandra, verdict } of r.windows) {
    const part = { start, end, moon_rasi, chandra, verdict };
    const prev = out.at(-1);
    if (prev?.moon_nakshatra === moon_nakshatra) {
      prev.end = end;
      prev.parts.push(part);
    } else out.push({ start, end, moon_nakshatra, tara, parts: [part] });
  }
  const last = out.at(-1);
  if (last) {
    const star = p.nakshatra.at(-1);
    if (star?.name === last.moon_nakshatra && Date.parse(star.end) > Date.parse(last.end)) last.end = star.end;
    const part = last.parts.at(-1)!;
    const sign = p.moon_rasi.at(-1);
    if (sign?.name === part.moon_rasi && Date.parse(sign.end) > Date.parse(part.end)) {
      part.end = Date.parse(sign.end) < Date.parse(last.end) ? sign.end : last.end;
    }
  }
  return out;
}

/**
 * The one verdict of a tara period; undefined when its parts differ, or when the Moon changes sign after
 * the next sunrise but before the tara ends (that stretch belongs to the next day's reading).
 */
export function periodVerdict(x: TaraPeriod): Verdict | undefined {
  if (Date.parse(x.parts.at(-1)!.end) < Date.parse(x.end)) return undefined;
  return x.parts.every((p) => p.verdict === x.parts[0].verdict) ? x.parts[0].verdict : undefined;
}

/** Which of the day's taras is running at `now`; -1 when `now` is outside this day. */
export function currentPeriod(r: DayReading, periods: TaraPeriod[], now: number): number {
  const live = windowNow(r, now);
  return live ? periods.findIndex((x) => x.parts.some((p) => p.start === live.start)) : -1;
}

/** The tara that follows `last`, taken from the next day's own reading so that both pages agree. */
export function followingPeriod(last: TaraPeriod, nextDay: TaraPeriod[]): TaraPeriod | undefined {
  return nextDay.find((x) => x.tara.number === (last.tara.number % 9) + 1
    && Math.abs(Date.parse(x.start) - Date.parse(last.end)) <= 120_000);
}

/** When a part runs, in words; undefined when it covers its whole tara period. */
export function partWhen(
  x: TaraPeriod, i: number, clock: (iso: string) => string, t: { untilT: (s: string) => string; fromT: (s: string) => string },
): string | undefined {
  const { start, end } = x.parts[i];
  const toEnd = Date.parse(end) >= Date.parse(x.end);
  if (i === 0) return toEnd ? undefined : t.untilT(clock(end));
  return toEnd ? t.fromT(clock(start)) : `${clock(start)} – ${clock(end)}`;
}

export type TaraStep = { state: 'past' | 'now' | 'next'; name: string; quality: Quality; start?: string; end?: string };

/**
 * The tara before, the one running at `now` and the one after it. The Moon's stars follow each other
 * in order, so the taras do too; each changes when the panchangam's star does, also across sunrise.
 * Undefined when `now` is outside this day.
 */
export function tarasAround(r: DayReading, stars: Panchang['nakshatra'], now: number): TaraStep[] | undefined {
  const guide = r.tara_guide ?? [];
  const current = windowNow(r, now);
  const star = stars.find((s) => Date.parse(s.start) <= now && now < Date.parse(s.end));
  if (!current || !star || guide.length !== 9) return undefined;
  const at = (step: number) => {
    const { name, quality } = guide[(current.tara.number - 1 + step + 9) % 9];
    return { name, quality };
  };
  return [
    { state: 'past', ...at(-1), end: star.start },
    { state: 'now', ...at(0), start: star.start, end: star.end },
    { state: 'next', ...at(1), start: star.end },
  ];
}
