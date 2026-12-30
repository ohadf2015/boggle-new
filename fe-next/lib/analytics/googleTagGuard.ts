import { hideUrlSecrets } from './hideUrlSecrets';

export const GA4_ID = 'G-7VLG16BJQH';
const TAG_IDS = [GA4_ID, process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID].filter(Boolean);

export const holdsSecret = (address: string): boolean => hideUrlSecrets(address) !== address;

/** Google's tag reads the address by itself, so it may only load on one without a secret. */
export const googleTagMayLoad = (): boolean => !holdsSecret(window.location.href);

function turnOffFor(address: string): void {
  if (!holdsSecret(address) || !document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) return;
  for (const id of TAG_IDS) (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = true;
}

/**
 * A loaded tag sends a page view on every in-app move, and the next one names the previous address.
 * Neither can be rewritten, so Google's own off switch goes on before the move and stays on until a full page load.
 */
export function guardGoogleTag(): () => void {
  const { history } = window;
  const undo = (['pushState', 'replaceState'] as const).map((method) => {
    const original = history[method];
    const guarded: History['pushState'] = function (state, title, url) {
      if (url != null) turnOffFor(new URL(url, window.location.href).href);
      return original.call(history, state, title, url);
    };
    history[method] = guarded;
    return () => { if (history[method] === guarded) history[method] = original; };
  });
  const onPop = () => turnOffFor(window.location.href);
  window.addEventListener('popstate', onPop, true);
  return () => {
    undo.forEach((fn) => fn());
    window.removeEventListener('popstate', onPop, true);
  };
}
