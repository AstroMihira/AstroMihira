'use client';

import Link from 'next/link';

import { useI18n } from '@/lib/i18n/client';
import { SIDDHANTA } from '@/lib/i18n/ui-siddhanta';
import { ROUTES } from '@/lib/routes';

/** Which siddhanta the numbers follow; with `full`, also what it means and why other panchangams differ. */
export function SiddhantaNote({ full = false, className }: { full?: boolean; className?: string }) {
  const { locale } = useI18n();
  const s = SIDDHANTA[locale];
  return (
    <p className={className}>
      {full ? <><b>{s.line}</b> {s.why} {s.differ}</> : <Link href={`${ROUTES.jyotisham.path}#siddhanta`}>{s.line}</Link>}
    </p>
  );
}
