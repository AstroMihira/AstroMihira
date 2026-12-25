import type { Panchang } from './panchang-types';
import type { DayReading, DayWindow, Quality } from './today-types';

/** The part of the day running at `now`; undefined when `now` is outside this panchangam day. */
export function windowNow(r: DayReading, now: number): DayWindow | undefined {
  return r.windows.find((w) => Date.parse(w.start) <= now && now < Date.parse(w.end));
}

/** The window a summary describes: the one running now, else (another day) the one covering most daylight. */
export function shownWindow(r: DayReading, now: number): DayWindow {
  return windowNow(r, now) ?? r.windows.find((w) => w.start === r.headline.window_start) ?? r.windows[0];
}

/** The day's taras in order. Windows that differ only in the Moon's sign are joined. */
export function taraPeriods(r: DayReading): Pick<DayWindow, 'start' | 'end' | 'tara'>[] {
  const out: Pick<DayWindow, 'start' | 'end' | 'tara'>[] = [];
  for (const { start, end, tara } of r.windows) {
    const prev = out.at(-1);
    if (prev?.tara.number === tara.number) prev.end = end;
    else out.push({ start, end, tara });
  }
  return out;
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
