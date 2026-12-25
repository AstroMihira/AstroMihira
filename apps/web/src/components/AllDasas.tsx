'use client';

import { useEffect, useState } from 'react';

import { localToday } from '@/components/BirthFields';
import { postJson } from '@/lib/account-client';
import type { AllDasasResponse, DasaRow, Period, StoredChart } from '@/lib/chart-types';
import { fmtDate } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { DASA } from '@/lib/i18n/ui-dasa';
import { wholeSpan } from '@/lib/spans';

type Current = { maha: Period; antar: Period; pratyantara: Period | null } | undefined;

/** Every maha dasa from birth; each opens to its antar dasas, and those to their pratyantaras (decision D38). */
export function AllDasas({ birth, current }: { birth: StoredChart['birth']; current: Current }) {
  const { t, locale } = useI18n();
  const d = DASA[locale];
  const [rows, setRows] = useState<DasaRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const { date, time, placeId, fold } = birth;

  useEffect(() => {
    if (!placeId) return;
    let live = true;
    setRows(null);
    setFailed(false);
    postJson<AllDasasResponse>('/api/dasas', { date, time, placeId, today: localToday(), fold: fold ?? undefined })
      .then((res) => { if (live) { if (res.ok) setRows(res.data.maha_dasas); else setFailed(true); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [date, time, placeId, fold]);

  if (!placeId) return null;
  return (
    <section>
      <h2>{d.all.title}</h2>
      <p>{d.all.lead}</p>
      {failed && <p className="error" role="alert">{d.all.failed}</p>}
      {!failed && !rows && <p className="muted" role="status">{t.common.loading}</p>}
      {rows && (
        <div className="pd-list dasa-all">
          <div className="pd-row pd-head" aria-hidden="true">
            <span>{d.cols.lord}</span><span>{d.cols.from}</span><span>{d.cols.to}</span><span>{d.cols.length}</span>
          </div>
          <Rows rows={rows} path={current ? [current.maha, current.antar, current.pratyantara] : []} level={0} born={date} />
        </div>
      )}
      <p className="hint">{d.all.note}</p>
    </section>
  );
}

/** `path` holds the running period of this level and of the levels inside it; empty outside the running period. */
function Rows({ rows, path, level, born }: { rows: DasaRow[]; path: (Period | null)[]; level: number; born: string }) {
  const today = localToday();
  return rows.map((r) => {
    const now = path[0]?.lord === r.lord && path[0].end === r.end;
    return <Row key={r.end} r={r} now={now} past={!now && r.end <= today} path={now ? path.slice(1) : []} level={level} born={born} />;
  });
}

function Row({ r, now, past, path, level, born }: { r: DasaRow; now: boolean; past: boolean; path: (Period | null)[]; level: number; born: string }) {
  const { locale, graha } = useI18n();
  const d = DASA[locale];
  // The rows inside are only drawn once opened: there are more than 800 in all.
  const [open, setOpen] = useState(now);
  const lord = graha(r.lord);
  const cells = (
    <>
      <span>
        <b>{level === 0 ? d.maha(lord) : level === 1 ? d.antar(lord) : lord}</b>
        {now && <span className="badge">{d.nowBadge}</span>}
        {level === 0 && <small className="pd-focus">{d.all.age(wholeSpan(born, r.start)[0], wholeSpan(born, r.end)[0])}</small>}
      </span>
      <span>{fmtDate(r.start)}{r.at_birth && <small className="pd-focus">{d.all.atBirth}</small>}</span>
      <span>{fmtDate(r.end)}</span>
      <span>{d.duration(...wholeSpan(r.start, r.end))}</span>
    </>
  );
  const cls = `all-item level-${level}${now ? ' current' : ''}${past ? ' past' : ''}`;
  if (!r.parts) return <div className={`${cls} pd-row`}>{cells}</div>;
  return (
    <details className={cls} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="pd-row">{cells}</summary>
      {open && <Rows rows={r.parts} path={path} level={level + 1} born={born} />}
    </details>
  );
}
