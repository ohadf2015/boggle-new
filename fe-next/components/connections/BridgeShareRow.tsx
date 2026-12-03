'use client';

import { useCallback, useState } from 'react';
import { Share2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { stripEmoji } from '@/lib/share/stripEmoji';
import { shareWithFallback } from '@/utils/shareWithFallback';

interface BridgeShareRowProps {
  shareText: string;
  onShareClick?: (method: 'native' | 'copy') => void;
}

const BTN =
  'flex flex-1 items-center justify-center gap-2 rounded-neo border-3 border-neo-black px-3 py-2.5 font-neo-display text-sm font-black shadow-hard-sm transition-transform active:translate-y-0.5';

/** Share for the Word Bridge results; without a share sheet the text is copied. */
export default function BridgeShareRow({ shareText, onShareClick }: BridgeShareRowProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const text = stripEmoji(shareText);

  const handleShare = useCallback(async () => {
    const native = typeof navigator !== 'undefined' && !!navigator.share;
    onShareClick?.(native ? 'native' : 'copy');
    if ((await shareWithFallback({ text })) === 'copied') {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }, [onShareClick, text]);

  return (
    <div data-testid="bridge-share-row" className="flex">
      <button type="button" onClick={handleShare} className={`${BTN} bg-neo-purple text-neo-white`}>
        <Share2 className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />
        {copied ? t('common.copied') : t('share.emojiCard.share')}
      </button>
    </div>
  );
}
