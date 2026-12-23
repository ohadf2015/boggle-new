'use client';

import { memo, useCallback, useState, type CSSProperties } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import { tvJoinAddress } from '@/lib/education/tvJoinAddress';
import { PRESS, useShuffledOrder, type Translate } from '@/components/education/live/eduLiveStyles';
import { HERO_CODE_TEXT, HERO_CODE_TEXT_COMPACT, HERO_QR_SIZE, HERO_QR_SIZE_COMPACT, codeCharacters } from './projectorLobbyModel';
import { CREAM_STICKER } from './projectorNbStyles';

interface ProjectorJoinPanelProps {
  gameCode: string;
  /** The class's own code: it also walks a student into the live game, so it is the one to type. The QR keeps the room code. */
  classCode?: string | null;
  /** Locale segment of the join route: only `/[locale]/join/[code]` resolves. */
  language: string;
  baseUrl: string;
  t: Translate;
  /** Nobody in yet: the QR beckons so the room's eye goes to the way in. */
  waiting?: boolean;
  /** Lesson words share the wall: code and QR go side by side. */
  compact?: boolean;
}

/** The only code and QR on the wall: the address on a pink highlight, the code on cream tiles. Code and address are ASCII, so they stay LTR inside an RTL page. */
export const ProjectorJoinPanel = memo<ProjectorJoinPanelProps>(function ProjectorJoinPanel({ gameCode, classCode, language, baseUrl, t, waiting = false, compact = false }) {
  const joinUrl = `${baseUrl}/${language}/join/${gameCode}`;
  const address = `${tvJoinAddress(baseUrl, language, '')}/join`;
  const chars = codeCharacters(classCode || gameCode);
  const codeLabel = t(classCode ? 'education.projectorLobby.gameCode' : 'tvBroadcast.gameCode');
  const dropOrder = useShuffledOrder(chars.length);
  const [copied, setCopied] = useState(false);

  // The link, never the bare code: pasted into Google Classroom, six characters are a dead end.
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      toast.success(t('share.linkCopied'));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t('share.codeCopyError'));
    }
  }, [joinUrl, t]);

  return (
    <section
      data-testid="projector-join-panel"
      data-compact={compact ? 'true' : 'false'}
      className="flex h-full flex-col items-center justify-center gap-[clamp(0.5rem,1.6cqh,1.75rem)] rounded-neo-xl border-[3px] border-edu-line bg-edu-surface p-3 text-edu-ink shadow-edu-lip @5xl:p-[clamp(0.75rem,1.4cqw,2rem)]"
    >
      <div className="flex w-full flex-wrap items-center justify-center gap-x-[0.5em] gap-y-1 font-neo-display font-black leading-tight text-[clamp(1.125rem,min(2.4cqw,4.4cqh),3.75rem)]">
        <span className="text-[0.62em] font-bold text-edu-ink">{t('eduLiveRoom.lobby.joinAt')}</span>
        <span data-testid="projector-join-address" dir="ltr" className="min-w-0 break-all rounded-neo bg-neo-pink px-[0.3em] py-[0.05em] text-neo-black [unicode-bidi:isolate]">
          {address}
        </span>
        <button
          type="button"
          data-testid="projector-copy"
          onClick={copy}
          aria-label={t('eduLiveRoom.lobby.copyLink')}
          title={t('eduLiveRoom.lobby.copyLink')}
          className={cn('grid size-11 shrink-0 place-items-center rounded-neo border-[3px] border-edu-line bg-edu-surface text-edu-ink shadow-edu-lip-sm', PRESS)}
        >
          {copied ? <Check className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
        </button>
      </div>

      <div className={cn('flex max-w-full flex-col items-center gap-[clamp(0.5rem,1.6cqh,1.75rem)]', compact && '@5xl:flex-row @5xl:gap-[clamp(1rem,2cqw,3rem)]')}>
      <div className="flex max-w-full flex-col items-center gap-[clamp(0.5rem,1.4cqh,1.25rem)]">
      <span data-testid="projector-code-sticker" aria-hidden="true" className={cn(CREAM_STICKER, 'text-[clamp(1rem,min(1.6cqw,3cqh),2.5rem)]')}>
        {codeLabel}
      </span>
      <div
        data-testid="projector-code"
        dir="ltr"
        role="status"
        aria-label={`${codeLabel}: ${chars.join(' ')}`}
        className={cn('flex max-w-full items-center gap-[0.06em] font-neo-display font-black leading-none tabular-nums [unicode-bidi:isolate]', compact ? HERO_CODE_TEXT_COMPACT : HERO_CODE_TEXT)}
      >
        {chars.map((char, index) => (
          <span
            key={`${char}-${index}`}
            data-testid="projector-code-char"
            aria-hidden="true"
            style={{ '--tilt': '0deg', animationDelay: `${dropOrder[index] * 70 + 180}ms` } as CSSProperties}
            className="inline-flex min-w-[0.78em] items-center justify-center rounded-[0.12em] border-[0.035em] border-neo-black bg-edu-tile px-[0.04em] pb-[0.05em] text-neo-black shadow-[0_0.05em_0_0] shadow-neo-black motion-safe:animate-[edu-live-drop_520ms_cubic-bezier(0.34,1.56,0.64,1)_backwards]"
          >
            {char}
          </span>
        ))}
      </div>
      </div>

      <div data-gr-block=""
        data-testid="projector-qr"
        data-waiting={waiting ? 'true' : 'false'}
        data-join-url={joinUrl}
        className="relative shrink-0 rounded-neo-lg border-[3px] border-neo-black bg-edu-paper p-[clamp(0.375rem,0.8cqw,1rem)] shadow-edu-lip"
      >
        {waiting && (
          <span aria-hidden="true" className="pointer-events-none absolute -inset-[8px] rounded-neo-lg border-4 border-neo-pink/60 motion-safe:animate-[edu-live-beckon_2.2s_ease-in-out_infinite]" />
        )}
        <QRCodeSVG value={joinUrl} size={512} level="M" title={t('education.projectorLobby.scanToJoin')} className={cn('block', compact ? HERO_QR_SIZE_COMPACT : HERO_QR_SIZE)} />
      </div>
      </div>
    </section>
  );
});

export default ProjectorJoinPanel;
