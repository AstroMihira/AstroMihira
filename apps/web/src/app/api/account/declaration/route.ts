import { z } from 'zod';

import { confirm } from '@/lib/server/accounts';
import { allow, fail, ok, readBody } from '@/lib/server/guard';
import { currentUser } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

const Body = z.object({ declaration: z.literal(true).optional(), age: z.literal(true).optional() }).strict()
  .refine((b) => b.declaration || b.age, 'Nothing was ticked.');

/** POST /api/account/declaration: a signed-in user accepts the current declaration (D40) and confirms being 18 or older (D43); each is saved once per version. */
export async function POST(req: Request) {
  const body = await readBody(req, Body);
  if ('response' in body) return body.response;
  const user = await currentUser();
  if (!user) return fail(401, 'signed_out', 'Please sign in.');
  if (!await allow(`declaration:user:${user.id}`, 20, 900)) return fail(429, 'rate_limited', 'Too many attempts. Please wait 15 minutes.');
  await confirm(user.id, body.data);
  return ok();
}
