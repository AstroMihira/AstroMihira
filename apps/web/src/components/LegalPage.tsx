import Link from 'next/link';

import type { Locale } from '@/lib/i18n';
import { getDict } from '@/lib/i18n/server';
import { LEGAL } from '@/lib/i18n/ui-legal';
import { LEGAL_UPDATED, PRIVACY, TERMS, type LegalSection, type LegalText } from '@/lib/legal';
import { hi } from '@/lib/legal-text/hi';
import { kn } from '@/lib/legal-text/kn';
import { ta } from '@/lib/legal-text/ta';
import { te } from '@/lib/legal-text/te';
import { ROUTES } from '@/lib/routes';

const EN: LegalText = { privacy: PRIVACY, terms: TERMS };
const TEXT: Record<Locale, LegalText> = { en: EN, te, hi, kn, ta };

function Sections({ list, anchors }: { list: LegalSection[]; anchors: boolean }) {
  return list.map((s) => (
    <section key={s.id} id={anchors ? s.id : undefined}>
      <h2>{s.title}</h2>
      {s.body.map((b, i) => (typeof b === 'string'
        ? <p key={i}>{b}</p>
        : <ul key={i}>{b.map((x) => <li key={x}>{x}</li>)}</ul>))}
    </section>
  ));
}

/** The Terms or the Privacy Policy in the reader's language: in short, then in full, with the English text below. */
export async function LegalPage({ doc }: { doc: 'privacy' | 'terms' }) {
  const { locale, t } = await getDict();
  const l = LEGAL[locale];
  const updated = new Intl.DateTimeFormat(`${locale}-IN`, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${LEGAL_UPDATED}T00:00:00Z`));
  return (
    <article className="legal">
      <h1>{locale === 'en' ? ROUTES[doc].title : t[doc]}</h1>
      <p className="muted">{l.updated}: {updated}</p>
      <section className="panel" aria-labelledby="legal-short">
        <h2 id="legal-short">{l.short}</h2>
        <ul>{l[doc].map((x) => <li key={x}>{x}</li>)}</ul>
        {l.translated && <p className="muted">{l.translated}</p>}
      </section>
      <Sections list={TEXT[locale][doc]} anchors />
      {locale !== 'en' && (
        <details lang="en">
          <summary>English</summary>
          <Sections list={EN[doc]} anchors={false} />
        </details>
      )}
      <p><Link href={ROUTES.contact.path}>{l.questions}</Link></p>
    </article>
  );
}
