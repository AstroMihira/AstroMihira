'use client';

import { currentPeriod, type TaraPeriod } from '@/lib/day-window';
import { useI18n } from '@/lib/i18n/client';
import { useClock } from '@/lib/settings-client';
import type { DayReading } from '@/lib/today-types';

/**
 * Under the day's tara boxes: the tara that follows the last one. The nine taras come in a fixed order.
 * Left out while an earlier tara is running, because the next one is then already among the boxes.
 */
export function NextTara({ r, periods, now }: { r: DayReading; periods: TaraPeriod[]; now: number }) {
  const { t, name } = useI18n();
  const { clock } = useClock();
  const last = periods.at(-1);
  if (!last || r.tara_guide?.length !== 9) return null;
  const current = currentPeriod(r, periods, now);
  if (current >= 0 && current < periods.length - 1) return null;
  const next = r.tara_guide[last.tara.number % 9];
  return <p className="small muted next-tara">{t.today.nextTara(name('tara', next.name), clock(last.end, ''))}</p>;
}
