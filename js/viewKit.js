/** Shared env accessor for view factories. */

export function makeUse(getEnv) {
  return () => getEnv();
}
