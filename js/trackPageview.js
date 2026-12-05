/**
 * SPA route hook. Hub visit-pixel covers hosted page loads; no GoatCounter.
 * Kept so app.js route changes stay a single call site if a first-party
 * route beacon is wired later.
 */
export function trackPageview() {
  /* no-op */
}
