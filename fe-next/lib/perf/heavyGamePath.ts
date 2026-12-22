/**
 * Routes where first paint is a fullscreen game shell. Third-party boot
 * (GSI, gtag fallback) on these paths competes with LCP/TBT — PSI unused-js
 * on /singleplayer was 76KiB GSI + 68KiB gtag with the game overlay as LCP.
 */
const HEAVY_GAME_PREFIXES = [
  '/singleplayer',
  '/multiplayer',
  '/education/live',
  '/adventure',
  '/daily',
  '/challenge',
  '/brain',
  '/custom',
  '/v2',
] as const;

export function stripLocalePrefix(pathname: string): string {
  const stripped = pathname.replace(/^\/(en|he|sv|ja|es|ru)(?=\/|$)/, '');
  return stripped.length === 0 ? '/' : stripped;
}

export function isHeavyGamePath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const path = stripLocalePrefix(pathname);
  return HEAVY_GAME_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

// Hubs under a heavy prefix that are menus, not game shells: they keep the perf deferrals but need the tab bar and footer.
const SITE_CHROME_HUBS: ReadonlySet<string> = new Set(['/daily']);

export function rendersSiteChrome(pathname: string | null | undefined): boolean {
  if (!isHeavyGamePath(pathname)) return true;
  const path = stripLocalePrefix(pathname as string).replace(/(.)\/+$/, '$1');
  return SITE_CHROME_HUBS.has(path);
}
