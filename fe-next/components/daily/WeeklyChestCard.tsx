'use client'
import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { Check, Sparkles, Info } from 'lucide-react'
import { m, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'
import { useWeeklyChest, type PendingChest, type WeeklyChestState } from '@/hooks/useWeeklyChest'
import posthog from '@/lib/analytics/lazyPosthog'
import { CHEST_DAYS_REQUIRED } from '@/lib/daily/weeklyChest'
import { WeeklyChestPlaceholder } from './WeeklyChestPlaceholder'
import { CHEST_DROP_ODDS, weeklyChestSource } from '@/lib/avatar/chestDrops'
import { RARITY_TOKENS } from '@/lib/avatar/rarity'
import ChestItemPrize from '@/components/avatar/chest/ChestItemPrize'
import motion from '@/components/home-preview/homeMotion.module.css'
import { importOptional } from '@/lib/deploy/optionalImport'

const WeeklyChestInfoModal = dynamic(() => import('./WeeklyChestInfoModal'), { ssr: false })

type Gsap = typeof import('gsap').default
const loadGsap = (): Promise<Gsap> => importOptional(() => import('gsap')).then((mod) => mod.default)
const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const CHEST_IMG: Record<'bronze' | 'silver' | 'gold', string> = {
  bronze: '/daily/chests/chest-bronze.jpg',
  silver: '/daily/chests/chest-silver.jpg',
  gold: '/daily/chests/chest-gold.jpg',
}

interface Props {
  onChestClaimed: (chest: PendingChest) => void
}

/**
 * The weekly chest: five chunky day cells that fill on any five days of the week (the same
 * server count the chest is claimed by), one status line, the prize inside, and the open button.
 * The week strip and the freezes live on the streak card above it, so this card shows neither:
 * two strips of the same week, built two ways, read as out of sync.
 */
export default function WeeklyChestCard({ onChestClaimed }: Props) {
  return <WeeklyChestCardView chest={useWeeklyChest()} onChestClaimed={onChestClaimed} />
}

type ChestView = Pick<
  WeeklyChestState,
  'loading' | 'daysCompleted' | 'cycleStart' | 'isClaimable' | 'pendingChest' | 'openedChest' | 'projectedTier' | 'weekScore' | 'claiming' | 'claimError' | 'claim'
>

/** The card itself, fed the chest state (the hook's answer, or a fixed one for a preview). */
export function WeeklyChestCardView({ chest, onChestClaimed }: Props & { chest: ChestView }) {
  const { t } = useLanguage()
  const {
    loading,
    daysCompleted,
    cycleStart,
    isClaimable,
    pendingChest,
    openedChest,
    projectedTier,
    weekScore,
    claiming,
    claimError,
    claim,
  } = chest
  const chestRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [infoOpen, setInfoOpen] = useState(false)

  // Defensive: callers may receive partial / error payloads. Always render integers.
  const safeDays = Number.isFinite(daysCompleted)
    ? Math.max(0, Math.min(7, Math.trunc(daysCompleted)))
    : 0
  // Any 5 days of the calendar week fill the chest (see lib/daily/weeklyChest).
  const filled = Math.min(safeDays, CHEST_DAYS_REQUIRED)
  const remaining = Math.max(0, CHEST_DAYS_REQUIRED - safeDays)
  // The server keeps the latest opened chest for a week, so on a Monday it can be last week's.
  // An older server sends no week: treat it as this week's, as before.
  const openedThisWeek = !isClaimable && !!openedChest && (!openedChest.cycleStart || openedChest.cycleStart === cycleStart)
  const openedLastWeek = !isClaimable && !!openedChest && !openedThisWeek

  // Idle float; intensifies when claimable. gsap loads on demand so the hub's first load never pays for it.
  useEffect(() => {
    const chest = chestRef.current
    if (loading || !chest || reducedMotion()) return
    let tween: { kill: () => void } | undefined
    let cancelled = false
    void loadGsap().then((gsap) => {
      if (cancelled) return
      tween = isClaimable
        ? gsap.to(chest, { scale: 1.08, y: -3, yoyo: true, repeat: -1, duration: 0.7, ease: 'sine.inOut' })
        : gsap.to(chest, { y: -2, yoyo: true, repeat: -1, duration: 1.6, ease: 'sine.inOut' })
    })
    return () => { cancelled = true; tween?.kill() }
  }, [loading, isClaimable])

  // Impression: once, when the loaded card is actually on screen.
  const seenRef = useRef(false)
  const impression = useRef({ safeDays, projectedTier, isClaimable, weekScore })
  impression.current = { safeDays, projectedTier, isClaimable, weekScore }
  useEffect(() => {
    const card = cardRef.current
    if (loading || !card || seenRef.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      if (seenRef.current || !entries.some((entry) => entry.isIntersecting)) return
      seenRef.current = true
      observer.disconnect()
      const now = impression.current
      posthog.capture('growth:weekly_chest_card_seen', {
        daysCompleted: now.safeDays,
        projectedTier: now.projectedTier ?? 'bronze',
        isClaimable: now.isClaimable,
        weekScore: now.weekScore,
      })
    })
    observer.observe(card)
    return () => observer.disconnect()
  }, [loading])

  const handleClaim = async () => {
    if (claiming) return
    const result = await claim()
    if (result) onChestClaimed(result)
  }

  if (loading) return <WeeklyChestPlaceholder />

  // Pre-claim, show the *projected* tier (what they'd get right now) instead of a
  // misleading hardcoded fallback. Once claimable, the real pending tier wins; once opened, the opened one.
  const tier: 'bronze' | 'silver' | 'gold' =
    pendingChest?.tier ?? (openedThisWeek ? openedChest?.tier : undefined) ?? projectedTier ?? 'bronze'
  const tierLabel = t(
    `daily.weeklyChest.tier${tier.charAt(0).toUpperCase() + tier.slice(1)}`
  )

  const status = isClaimable
    ? t('daily.weeklyChest.claimReady').replace('{tier}', tierLabel)
    : openedThisWeek
      ? t('daily.weeklyChest.openedTitle')
      : t('daily.weeklyChest.daysRemaining').replace('{n}', String(remaining)).replace('{tier}', tierLabel)

  return (
    <div
      ref={cardRef}
      data-state={isClaimable ? 'ready' : openedThisWeek ? 'opened' : 'filling'}
      className="relative isolate w-full overflow-hidden rounded-neo-xl border-[3px] border-neo-black bg-neo-navy-light p-4 shadow-hard"
    >
      {isClaimable && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
          <span className={`${motion.stripes} ${motion.stripesLight}`} />
          <span className={motion.shine} style={{ animationDelay: '1.2s' }} />
        </span>
      )}

      {/* Top: the chest, what this week is up to, and the day count. */}
      <div className="flex items-center gap-3">
        <button
          ref={chestRef}
          type="button"
          onClick={() => setInfoOpen(true)}
          className="relative shrink-0 -rotate-3 rounded-neo-lg border-[3px] border-neo-black bg-neo-lime p-1 shadow-[0_4px_0_0] shadow-neo-black focus:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-cyan"
        >
          <Image
            src={CHEST_IMG[tier]}
            alt={tierLabel}
            data-testid="chest-tier-thumb"
            width={64}
            height={64}
            className="h-16 w-16 rounded-[10px]"
            unoptimized
          />
          {isClaimable && (
            <Sparkles
              aria-hidden="true"
              className="absolute -top-3 -end-3 h-6 w-6 text-neo-yellow drop-shadow-[0_2px_0_rgba(0,0,0,0.9)]"
            />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-neo-display text-[11px] font-bold uppercase tracking-wider text-neo-lime rtl:tracking-normal">
              {t('daily.weeklyChest.title')}
            </span>
            <span
              className="rounded-full border-2 border-neo-black bg-neo-yellow px-2 py-px font-neo-display text-[11px] font-bold leading-tight text-neo-black"
              data-testid="chest-day-counter"
            >
              {filled}/{CHEST_DAYS_REQUIRED}
            </span>
          </div>
          <p
            data-testid="chest-status"
            className={`mt-0.5 font-neo-display text-lg font-bold leading-tight ${isClaimable ? 'text-neo-yellow' : 'text-neo-cream'}`}
          >
            {status}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInfoOpen(true)}
          aria-label={t('daily.weeklyChest.info.title')}
          className="flex h-8 w-8 shrink-0 items-center justify-center self-start rounded-full border-2 border-neo-black bg-neo-cyan text-neo-black shadow-hard-xs focus:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cream active:translate-y-px"
        >
          <Info className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
        </button>
      </div>

      {/* Five days fill the chest: one chunky cell for each. */}
      <div
        className="mt-4 grid grid-cols-5 gap-2"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={CHEST_DAYS_REQUIRED}
        aria-valuenow={filled}
        aria-label={t('daily.weeklyChest.dayProgress').replace('{day}', String(filled))}
        data-testid="chest-progress-bar"
      >
        {Array.from({ length: CHEST_DAYS_REQUIRED }, (_, i) => {
          const on = i < filled
          return (
            <span
              key={i}
              data-testid="chest-cell"
              data-filled={on}
              aria-hidden="true"
              className={
                on
                  ? 'flex h-10 items-center justify-center rounded-neo border-[3px] border-neo-black bg-neo-lime text-neo-black shadow-[0_3px_0_0] shadow-neo-black'
                  : 'flex h-10 items-center justify-center rounded-neo border-[3px] border-dashed border-neo-cream/35 bg-neo-navy font-neo-display text-sm font-bold text-neo-cream/40'
              }
            >
              {on ? <Check className="h-5 w-5" strokeWidth={4} /> : i + 1}
            </span>
          )
        })}
      </div>

      {/* What's inside: an avatar part, luckier on a better week. */}
      {!openedThisWeek && (
        <p
          data-testid="chest-part-teaser"
          className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full border-2 border-neo-black bg-neo-black/40 px-2.5 py-1 text-xs font-bold text-neo-cream"
        >
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5 shrink-0" style={{ color: RARITY_TOKENS.legendary.hex }} />
          <span className="min-w-0">
            {t('avatarChest.weeklyTeaser', { legendary: CHEST_DROP_ODDS[weeklyChestSource(tier)].legendary, tier: tierLabel })}
          </span>
        </p>
      )}

      {/* The opened chest stays here (and after a reload) with the part it held: this week's, or last week's on a fresh week. */}
      {(openedLastWeek || (openedThisWeek && openedChest?.part)) && openedChest && (
        <div data-testid="chest-opened" data-week={openedThisWeek ? 'this' : 'last'} className="mt-3 flex flex-col items-center gap-1.5 rounded-neo-lg border-2 border-neo-black bg-neo-navy p-3">
          {openedLastWeek && (
            <p className="font-neo-display text-xs font-bold uppercase tracking-wider text-neo-cream/70 rtl:tracking-normal">{t('daily.weeklyChest.lastWeekOpened')}</p>
          )}
          {openedChest.part && (
            <ChestItemPrize drop={openedChest.part} source={weeklyChestSource(openedChest.tier)} />
          )}
        </div>
      )}

      <AnimatePresence>
        {isClaimable && (
          <m.button
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            onClick={handleClaim}
            disabled={claiming}
            aria-busy={claiming}
            className="relative mt-4 w-full overflow-hidden rounded-neo-lg border-[3px] border-neo-black bg-neo-yellow py-3 font-neo-display text-lg font-bold text-neo-black shadow-[0_5px_0_0] shadow-neo-black active:translate-y-[3px] active:shadow-[0_2px_0_0] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <span className={motion.shine} aria-hidden="true" />
            <span className="relative">{t('daily.weeklyChest.claimButton')}</span>
          </m.button>
        )}
      </AnimatePresence>

      {claimError && (
        <p role="alert" className="mt-2 text-xs font-bold text-neo-red">
          {t('daily.weeklyChest.claimError')}
        </p>
      )}

      {infoOpen && (
        <WeeklyChestInfoModal
          projectedTier={tier}
          weekScore={weekScore}
          onClose={() => setInfoOpen(false)}
        />
      )}
    </div>
  )
}
