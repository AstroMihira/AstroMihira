'use client';

import Link from 'next/link';
import { useState } from 'react';

import { AllDasas } from '@/components/AllDasas';
import { BirthForm } from '@/components/BirthForm';
import { SampleChart } from '@/components/SampleChart';
import { PeriodBody, PeriodCard, ToneBadge } from '@/components/DasaPhalaView';
import { ProfileEditor } from '@/components/ProfileEditor';
import { ProfileSwitcher } from '@/components/ProfilesManager';
import { useAccount } from '@/lib/account-client';
import { fmtDate, fmtTime } from '@/lib/glossary';
import { useI18n } from '@/lib/i18n/client';
import { DASA } from '@/lib/i18n/ui-dasa';
import { wholeSpan } from '@/lib/spans';
import { useChart } from '@/lib/use-chart';

export function DasasView() {
  const { t, a, locale, graha } = useI18n();
  const d = DASA[locale];
  const { setActive } = useAccount();
  const { me, active, chart, error, setGuest } = useChart();
  const [editing, setEditing] = useState<'new' | 'edit' | null>(null);

  if (me && !active) {
    return (
      <div className="panel">
        <p className="lead">{a.profiles.empty}</p>
        <h2>{a.profiles.addFirst}</h2>
        <ProfileEditor firstProfile onDone={(p) => setActive(p.id)} />
      </div>
    );
  }
  if (error) {
    return (<><ProfileSwitcher label={a.profiles.chartOf} /><p className="error" role="alert">{error}</p></>);
  }
  if (chart === undefined) return <p className="placeholder">{t.common.loading}</p>;
  if (!chart || editing) {
    const b = editing === 'edit' && chart ? chart.birth : null;
    return (
      <div className="form-beside">
        <div className="panel">
          <h2>{editing === 'new' ? a.profiles.anotherPerson : editing === 'edit' ? a.profiles.editDetails : t.today.enterBirth}</h2>
          <BirthForm key={editing ?? 'first'} submitLabel={a.profiles.showReading}
            initial={b?.placeId ? { name: b.name, date: b.date, time: b.time, place: { id: b.placeId, label: b.place, lat: b.lat, lon: b.lon, tz: b.zone } } : undefined}
            onSaved={(c) => { setGuest(c); setEditing(null); window.scrollTo(0, 0); }} />
          {editing && <button type="button" className="secondary" onClick={() => setEditing(null)}>{a.profiles.cancel}</button>}
          <p className="hint">{a.profiles.guestNote} <Link href="/signup">{a.nav.signUp}</Link> · <Link href="/login?next=/dasas">{a.nav.signIn}</Link></p>
        </div>
        <SampleChart />
      </div>
    );
  }

  const { birth, response } = chart;
  const cur = response.chart.vimshottari.current;
  const dp = response.dasa_phala;
  const who = active ? (
    <ProfileSwitcher label={a.profiles.readingFor} />
  ) : (
    <div className="profile-switcher guest-birth">
      <p><b>{a.profiles.readingFor}:</b> {birth.name ? <><b>{birth.name}</b>, </> : null}{fmtDate(birth.date)} · {fmtTime(birth.time)} · {birth.place}</p>
      <div className="guest-actions">
        <button type="button" className="link-button" onClick={() => setEditing('edit')}>{a.profiles.editDetails}</button>
        <button type="button" className="link-button" onClick={() => setEditing('new')}>{a.profiles.anotherPerson}</button>
      </div>
    </div>
  );
  if (!cur || !dp) return (<>{who}<p className="lead">{d.noPeriod}</p><AllDasas birth={birth} current={cur} /></>);

  const [m, an, p] = [graha(cur.maha.lord), graha(cur.antar.lord), cur.pratyantara ? graha(cur.pratyantara.lord) : null];
  const fr = dp.friendship;
  const pds = dp.pratyantaras ?? [];

  return (
    <>
      {who}

      <section className="dasa-now panel">
        <h2>{d.nowTitle}</h2>
        <p className="dasa-now-line">{d.nowLine(m, an, p)}</p>
        <p className="muted">{d.untilLine(fmtDate(cur.maha.end), fmtDate(cur.antar.end), cur.pratyantara ? fmtDate(cur.pratyantara.end) : null)}</p>
        {fr && (fr.maha_sees_antar && fr.antar_sees_maha
          ? <p>{d.friendship(m, an, d.view[fr.maha_sees_antar], d.view[fr.antar_sees_maha])}</p>
          : cur.maha.lord !== cur.antar.lord && <p>{d.nodeFriendship}</p>)}
      </section>

      <section>
        <h2>{d.title}</h2>
        <p>{d.lead}</p>
        <div className="dasa-cards">
          <PeriodCard title={d.maha(m)} j={dp.maha} />
          <PeriodCard title={d.antar(an)} j={dp.antar} />
        </div>
      </section>

      {pds.length > 0 && (
        <section>
          <h2>{d.pdTitle(an)}</h2>
          <p>{d.pdLead}</p>
          <div className="pd-list">
            <div className="pd-row pd-head" aria-hidden="true">
              <span>{d.cols.lord}</span><span>{d.cols.from}</span><span>{d.cols.to}</span><span>{d.cols.length}</span><span>{d.cols.tone}</span>
            </div>
            {pds.map((j) => (
              <details key={j.start} className={`pd-item ${j.tone}${j.current ? ' current' : ''}`} open={j.current}>
                <summary className="pd-row">
                  <span><b>{graha(j.lord)}</b>{j.current && <span className="badge">{d.nowBadge}</span>}<small className="pd-focus">{d.lordText[j.lord]?.focus}</small></span>
                  <span>{fmtDate(j.start)}</span>
                  <span>{fmtDate(j.end)}</span>
                  <span>{d.duration(...wholeSpan(j.start, j.end))}</span>
                  <span><ToneBadge tone={j.tone} /></span>
                </summary>
                <div className="pd-body"><PeriodBody j={j} theme /></div>
              </details>
            ))}
          </div>
        </section>
      )}

      <p className="hint">{d.disclaimer}</p>

      <AllDasas birth={birth} current={cur} />
    </>
  );
}
