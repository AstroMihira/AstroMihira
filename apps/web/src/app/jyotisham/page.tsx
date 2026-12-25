import type { Metadata } from 'next';
import Link from 'next/link';

import { getDict } from '@/lib/i18n/server';
import { JYOTISHAM } from '@/lib/i18n/ui-jyotisham';
import { SIDDHANTA } from '@/lib/i18n/ui-siddhanta';
import { ROUTES } from '@/lib/routes';

/** Where each "How to use this site" step leads, in the order of JYOTISHAM[locale].steps. */
const STEP_LINKS = [
  ROUTES.chart.path, ROUTES.chart.path, ROUTES.today.path, ROUTES.dasas.path,
  ROUTES.goodDays.path, ROUTES.compatibility.path, ROUTES.panchangam.path,
];

export async function generateMetadata(): Promise<Metadata> {
  return { title: JYOTISHAM[(await getDict()).locale].title };
}

/** "What is Jyotisham?": a short guide to Jyotisham and to this site (owner request 2026-12-22). */
export default async function Page() {
  const { locale } = await getDict();
  const j = JYOTISHAM[locale];
  const s = SIDDHANTA[locale];
  return (
    <article className="jyotisham-guide">
      <h1>{j.title}</h1>
      {j.intro.map((p, i) => <p key={i} className={i === 0 ? 'lead' : undefined}>{p}</p>)}

      <section id="siddhanta">
        <h2>{s.name}</h2>
        <p>{s.line} {s.why}</p>
        <p>{s.differ}</p>
      </section>

      <section>
        <h2>{j.ideasTitle}</h2>
        <table className="data">
          <thead><tr><th scope="col">{j.termCol}</th><th scope="col">{j.meaningCol}</th></tr></thead>
          <tbody>{j.ideas.map((x) => <tr key={x.term}><th scope="row">{x.term}</th><td>{x.text}</td></tr>)}</tbody>
        </table>
      </section>

      <section>
        <h2>{j.whyTitle}</h2>
        <ul>{j.why.map((x) => <li key={x.term}><b>{x.term}:</b> {x.text}</li>)}</ul>
        <p className="notice">{j.guide}</p>
      </section>

      <section>
        <h2>{j.howTitle}</h2>
        <ol className="guide-steps">
          {j.steps.map((x, i) => <li key={x.term}><Link href={STEP_LINKS[i]}><b>{x.term}</b></Link>: {x.text}</li>)}
        </ol>
      </section>

      <section>
        <h2>{j.tipsTitle}</h2>
        <ul>{j.tips.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
    </article>
  );
}
