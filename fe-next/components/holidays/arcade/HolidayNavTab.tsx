'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useHolidayLook } from '@/components/home-preview/event/holidayLook';
import { trackLandingCtaClick } from '@/utils/growthTracking';
import { cn } from '@/lib/utils';

type T = (key: string, params?: Record<string, string | number>) => string;

/** The holiday arcade as a raised tab in the bottom bar, on every page while a holiday is on or announced. */
export default function HolidayNavTab() {
  const { t, language } = useLanguage();
  const tt = t as T;
  const pathname = usePathname() ?? '';
  const look = useHolidayLook(language, tt);
  if (!look) return null;
  const open = look.live && !!look.href;
  // Before it opens, the tab leads to the holiday's own page, which says what is coming.
  const href = open ? look.href : look.soonHref;
  const here = !!look.href && pathname.startsWith(look.href);
  const label = open || !look.countdown ? tt('holiday.home.navLabel') : look.countdown;
  const body = (
    <>
      <span
        className={cn(
          'relative -mt-6 flex size-12 items-center justify-center rounded-2xl border-[3px] border-black shadow-[0_4px_0_0] shadow-neo-black short:-mt-4 short:size-10',
          open ? look.bg : 'bg-neo-navy-light',
          here && 'ring-2 ring-neo-lime ring-offset-2 ring-offset-neo-navy',
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- holiday prop sprite */}
        <img src={look.prop} alt="" width={36} height={36} decoding="async" className={cn('size-9 object-contain short:size-7', !open && 'grayscale')} />
        {open ? (
          <span aria-hidden="true" className="absolute -end-1.5 -top-1.5 size-3.5 animate-pulse rounded-full border-2 border-black bg-neo-lime motion-reduce:animate-none" />
        ) : (
          <span aria-hidden="true" className="absolute -end-2 -top-2 flex size-5 items-center justify-center rounded-full border-2 border-black bg-neo-cream text-black">
            <Lock className="size-3" />
          </span>
        )}
      </span>
      <span className="mt-1 max-w-[76px] truncate font-neo-display text-[11px] font-bold leading-none">{label}</span>
    </>
  );
  const cls = cn('flex min-w-[64px] flex-col items-center px-1', here ? 'text-neo-lime' : open ? 'text-neo-cream' : 'text-neo-cream/70');
  if (!href) return <span data-testid="nav-holiday-arcade" data-state="soon" className={cls}>{body}</span>;
  return (
    <Link
      href={href}
      data-testid="nav-holiday-arcade"
      data-state={open ? 'open' : 'soon'}
      aria-label={`${look.arcade}${open ? '' : ` · ${label}`}`}
      aria-current={here ? 'page' : undefined}
      onClick={() => trackLandingCtaClick('nav_holiday_arcade', { holiday: look.key, open })}
      className={cn(cls, 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neo-cyan rounded')}
    >
      {body}
    </Link>
  );
}
