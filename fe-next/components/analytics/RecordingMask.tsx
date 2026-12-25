'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import { isStudentScreen, stopRecording } from '@/lib/analytics/studentScreens';

// Screens that show names, rosters, class names or join codes. All of multiplayer: whether a room
// belongs to a class is only known after a lookup that can fail.
const PRIVATE = /^\/(teacher|student|join|report|multiplayer|admin|account|education\/(live|classroom-game|duels|classroom-addon|miss-gap[^/]*|classic-unplugged|unplugged-reteach|class-gap|class-win))(\/|$)/;

export const isPrivateScreen = (pathname: string): boolean => PRIVATE.test(pathname.replace(/^\/(en|he|sv|ja|es|ru)(?=\/|$)/, ''));

/** Student screens are not recorded. Elsewhere, recordings star out every word under .rr-mask; on <html>, so dialogs and toasts are covered too. */
export default function RecordingMask() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    const root = document.documentElement;
    const on = isPrivateScreen(pathname ?? '');
    root.classList.toggle('rr-mask', on);
    root.toggleAttribute('data-gr-no-capture', on);
    if (isStudentScreen(pathname ?? '', window.location.search)) stopRecording();
  }, [pathname]);
  return null;
}
