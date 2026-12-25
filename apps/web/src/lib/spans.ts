/** Whole years, months and days from one ISO date to another. */
export function wholeSpan(from: string, to: string): [number, number, number] {
  const [y1, m1, d1] = from.split('-').map(Number);
  const [y2, m2, d2] = to.split('-').map(Number);
  let y = y2 - y1, m = m2 - m1, d = d2 - d1;
  if (d < 0) { m -= 1; d += new Date(Date.UTC(y2, m2 - 1, 0)).getUTCDate(); }
  if (m < 0) { y -= 1; m += 12; }
  return [y, m, d];
}
