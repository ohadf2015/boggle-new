import { useSyncExternalStore } from 'react';
import { Capacitor } from '@capacitor/core';

const noopSubscribe = () => () => {};

/** The app loads the website's own HTML, so the first render must match the server's: not native. */
export function useIsNativeApp(): boolean {
  return useSyncExternalStore(noopSubscribe, () => Capacitor.isNativePlatform(), () => false);
}
