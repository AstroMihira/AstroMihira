'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';

import { postJson } from '@/lib/account-client';
import { clearBirthDetails } from '@/lib/birth-storage';
import { useI18n } from '@/lib/i18n/client';
import { DECLARATION } from '@/lib/i18n/ui-declaration';
import { ROUTES } from '@/lib/routes';

/** The declaration's tick box, on the sign-up form and in the one-time prompt. */
export function DeclarationCheck({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  const { locale, t } = useI18n();
  const [before, after] = DECLARATION[locale].text.split('{terms}');
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{before}<Link href={ROUTES.terms.path} target="_blank">{t.terms}</Link>{after}</span>
    </label>
  );
}

/** "I am 18 years or older" (D43): the person's own word, saved with the time. */
export function AgeCheck({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  const { locale } = useI18n();
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{DECLARATION[locale].age}</span>
    </label>
  );
}

type Pending = { declaration: boolean; age: boolean };

/** Pages that stay open before accepting: what is being agreed to, help, and data download or account deletion. */
const OPEN = [ROUTES.terms.path, ROUTES.privacy.path, ROUTES.contact.path, '/account'];

/** Shows the prompt in place of the page while a signed-in user has something left to confirm. */
export function DeclarationGate({ needed, children }: { needed: Pending | null; children: ReactNode }) {
  const path = usePathname();
  return needed && (needed.declaration || needed.age) && !OPEN.includes(path) ? <Prompt needed={needed} /> : children;
}

function Prompt({ needed }: { needed: Pending }) {
  const { locale, a } = useI18n();
  const d = DECLARATION[locale];
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (needed.declaration && !checked) return setError(d.needed);
    if (needed.age && !adult) return setError(d.ageNeeded);
    setError('');
    setBusy(true);
    const res = await postJson('/api/account/declaration', {
      ...(needed.declaration ? { declaration: true } : {}), ...(needed.age ? { age: true } : {}),
    });
    setBusy(false);
    // Signed out meanwhile: refresh shows the page as a guest.
    if (!res.ok && res.status !== 401) return setError(d.failed);
    router.refresh();
  }

  async function signOut() {
    await postJson('/api/auth/logout', {});
    clearBirthDetails();
    router.refresh();
  }

  return (
    <form className="panel declaration" onSubmit={submit} noValidate>
      <h1>{d.title}</h1>
      <p>{d.lead}</p>
      {needed.declaration && <DeclarationCheck checked={checked} onChange={setChecked} />}
      {needed.age && (
        <>
          <AgeCheck checked={adult} onChange={setAdult} />
          <p className="hint">{d.under18} <Link href="/account">{a.nav.account}</Link></p>
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="button-row">
        <button type="submit" className="cta" disabled={busy}>{busy ? a.working : d.button}</button>
        <button type="button" className="link-button" onClick={signOut}>{a.nav.signOut}</button>
      </div>
    </form>
  );
}
