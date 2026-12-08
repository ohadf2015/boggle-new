/** Safari caps `hardwareConcurrency` at 2 on every iPhone and iPad, so there it says nothing about the device. */
export function reportedCores(nav: { hardwareConcurrency?: number; userAgent?: string; maxTouchPoints?: number }): number | undefined {
  const ua = nav.userAgent ?? '';
  const appleTouch = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (nav.maxTouchPoints ?? 0) > 1);
  return appleTouch ? undefined : nav.hardwareConcurrency;
}
