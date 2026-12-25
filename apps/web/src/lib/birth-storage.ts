/**
 * Birth details typed on the site are kept in the tab only (sessionStorage), as the Privacy Policy
 * says. These helpers clear them on sign-out, and remove the copy that Good Days Together used to
 * leave in the browser (decision D42).
 */
const TAB_KEYS = ['grahavaani:chart', 'grahavaani:match', 'grahavaani:together'];
const OLD_TOGETHER_KEY = 'grahavaani:together';
const ACTIVE_PROFILE_KEY = 'grahavaani:profile';

export function removeOldTogether(): void {
  try { localStorage.removeItem(OLD_TOGETHER_KEY); } catch { /* storage off: nothing kept */ }
}

/** On sign-out and account deletion, so the next person on a shared computer sees nothing. */
export function clearBirthDetails(): void {
  try { for (const k of TAB_KEYS) sessionStorage.removeItem(k); } catch { /* storage off */ }
  try { localStorage.removeItem(ACTIVE_PROFILE_KEY); } catch { /* storage off */ }
  removeOldTogether();
}
