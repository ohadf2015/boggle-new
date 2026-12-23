import { useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSocket } from '@/utils/SocketContext';

/** The away warning only ever goes to a hidden tab, where a toast is unseen: put it in the tab title until the player looks. */
export function useAwayTitle(): void {
  const { socket } = useSocket();
  const { t } = useLanguage();

  useEffect(() => {
    if (!socket) return;
    let original: string | null = null;
    const restore = () => {
      if (original === null || document.visibilityState === 'hidden') return;
      document.title = original;
      original = null;
    };
    const warn = ({ secondsRemaining }: { secondsRemaining: number }) => {
      if (document.visibilityState !== 'hidden') return;
      original ??= document.title;
      document.title = t('hostView.afkWarning', { seconds: secondsRemaining });
    };
    socket.on('afkWarning', warn);
    document.addEventListener('visibilitychange', restore);
    return () => {
      socket.off('afkWarning', warn);
      document.removeEventListener('visibilitychange', restore);
      if (original !== null) document.title = original;
    };
  }, [socket, t]);
}
