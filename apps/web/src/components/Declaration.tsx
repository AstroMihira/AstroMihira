'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';

import { postJson } from '@/lib/account-client';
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

/** Pages that stay open before accepting: what is being agreed to, help, and data download or account deletion. */
const OPEN = [ROUTES.terms.path, ROUTES.privacy.path, ROUTES.contact.path, '/account'];

/** Shows the prompt in place of the page while a signed-in user has not accepted the current declaration. */
export function DeclarationGate({ needed, children }: { needed: boolean; children: ReactNode }) {
  const path = usePathname();
  return needed && !OPEN.includes(path) ? <Prompt /> : children;
}

function Prompt() {
  const { locale, a } = useI18n();
  const d = DECLARATION[locale];
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!checked) return setError(d.needed);
    setError('');
    setBusy(true);
    const res = await postJson('/api/account/declaration', { accept: true });
    setBusy(false);
    // Signed out meanwhile: refresh shows the page as a guest.
    if (!res.ok && res.status !== 401) return setError(d.failed);
    router.refresh();
  }

  async function signOut() {
    await postJson('/api/auth/logout', {});
    router.refresh();
  }

  return (
    <form className="panel declaration" onSubmit={submit} noValidate>
      <h1>{d.title}</h1>
      <p>{d.lead}</p>
      <DeclarationCheck checked={checked} onChange={setChecked} />
      {error && <p className="error" role="alert">{error}</p>}
      <div className="button-row">
        <button type="submit" className="cta" disabled={busy}>{busy ? a.working : d.button}</button>
        <button type="button" className="link-button" onClick={signOut}>{a.nav.signOut}</button>
      </div>
    </form>
  );
}
