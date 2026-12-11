'use client';

import { type CSSProperties, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTeacherPro } from '@/hooks/useTeacherPro';
import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';
import { friendlyOrders, ratingStars, supplyRegion, type SupplyCard } from '@/lib/education/teacherSupplies';
import { isTeacherProfile } from '@/lib/education/teacherRole';
import { cn } from '@/lib/utils';
import { trackGrowthEvent } from '@/utils/growthTracking';

type T = (key: string, params?: Record<string, string | number>) => string;

function SupplyTile({ card, index, language, t, motion }: { card: SupplyCard; index: number; language: string; t: T; motion: boolean }) {
  const price = new Intl.NumberFormat(language, { style: 'currency', currency: card.currency }).format(card.price);
  const orders = friendlyOrders(card.orders);
  const proof = [orders ? t('eduShell.home.supplies.sold', { orders: new Intl.NumberFormat(language).format(orders) }) : '', `${ratingStars(card.rating)}★`]
    .filter(Boolean)
    .join(' · ');
  return (
    <li className={cn('relative w-64 shrink-0 snap-start sm:w-auto', motion && 'supply-rise')} style={{ '--i': index } as CSSProperties}>
      <span aria-hidden="true" className="absolute inset-0 translate-y-1 ltr:translate-x-1 rtl:-translate-x-1 rounded-neo-lg bg-neo-black" />
      <a
        href={card.href}
        target="_blank"
        rel="sponsored noopener"
        onClick={() => trackGrowthEvent('teacher_supply_click', { item: card.topic, product_id: card.productId, locale: language })}
        className={cn(
          'group relative flex h-full flex-col gap-2.5 rounded-neo-lg border-[3px] border-neo-black bg-edu-surface p-2.5 text-edu-ink',
          'transition-transform duration-[var(--duration-release)] ease-[var(--ease-release)] motion-reduce:transition-none',
          'hover:-translate-y-1 focus-visible:-translate-y-1 active:translate-y-0.5 active:scale-[0.98]',
          'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan',
        )}
      >
        {/* Counts one view of this card at Shopli, which uses it to learn which products to show. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- 1x1 view counter */}
        <img src={card.seen} alt="" aria-hidden="true" width={1} height={1} loading="lazy" decoding="async" className="pointer-events-none absolute size-px opacity-0" />
        <span className="flex items-center gap-3">
          <span className="relative block size-[72px] shrink-0 overflow-hidden rounded-neo border-2 border-edu-line bg-edu-surface">
            {/* eslint-disable-next-line @next/next/no-img-element -- remote CDN thumbnail, sized and lazy */}
            <img
              src={card.imageUrl}
              alt=""
              width={72}
              height={72}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none"
            />
            {motion ? <span aria-hidden="true" className="supply-sheen pointer-events-none absolute inset-y-0 start-0 w-1/2 bg-edu-surface/50" style={{ '--i': index } as CSSProperties} /> : null}
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-neo-display text-base font-black leading-tight">{t(`eduShell.home.supplies.items.${card.topic}`)}</span>
            <span className="font-neo-body text-sm font-bold">{price}</span>
            <span className="font-neo-body text-xs font-semibold text-edu-ink/70">{proof}</span>
          </span>
        </span>
        <span className="font-neo-body text-sm font-semibold leading-snug text-edu-ink/85">{t(`eduShell.home.supplies.context.${card.topic}`)}</span>
      </a>
    </li>
  );
}

/** Shopli products for word games in class: free teachers on the live Home only. */
export function HomeSupplyLinks() {
  const { t, language } = useLanguage();
  const { user, profile } = useAuth();
  const pro = useTeacherPro();
  const motion = !useEduReducedMotion();
  const region = supplyRegion(language);
  // hasPro starts false, so wait for a known answer: a paying teacher must never see the cards flash.
  const eligible = Boolean(region && !pro.loading && pro.known && !pro.hasPro && user && user.is_anonymous !== true && isTeacherProfile(profile));
  const [cards, setCards] = useState<SupplyCard[]>([]);

  useEffect(() => {
    if (!eligible) return;
    const ctrl = new AbortController();
    fetch(`/api/education/supplies?locale=${encodeURIComponent(language)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : { cards: [] }))
      .then((body: { cards?: SupplyCard[] }) => setCards(Array.isArray(body.cards) ? body.cards : []))
      .catch(() => {});
    return () => ctrl.abort();
  }, [eligible, language]);

  if (!eligible || cards.length === 0) return null;
  const title = t('eduShell.home.supplies.title');
  return (
    <section data-testid="home-supplies" aria-label={title} className="min-w-0 rounded-neo-xl border-[3px] border-edu-line bg-edu-surface p-4 shadow-edu-lip sm:p-5">
      <h2 className="font-neo-display text-lg font-black leading-tight">{title}</h2>
      <ul className="relative -mx-1 mt-3 flex snap-x gap-3 overflow-x-auto px-1 pb-2 pt-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
        {cards.map((card, i) => (
          <SupplyTile key={card.topic} card={card} index={i} language={language} t={t as T} motion={motion} />
        ))}
      </ul>
      <p className="mt-2 font-neo-body text-xs font-semibold text-edu-ink/70">{t('eduShell.home.supplies.disclosure')}</p>
    </section>
  );
}
