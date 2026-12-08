'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Award, X, Snowflake, Sparkles, Share2, Loader2 } from 'lucide-react';
import { Coins } from '@/components/ui/CoinsIcon';
import { useLanguage } from '@/contexts/LanguageContext'
import { safeToLocaleString } from '@/utils/bcp47Locale'
import { cn } from '@/lib/utils'
import gsap from 'gsap'
import posthog from '@/lib/analytics/lazyPosthog'
import { triggerHaptic } from '@/utils/hapticFeedback'
import { getAssetUrl } from '@/lib/assets/cdn'
import type { PendingChest } from '@/hooks/useWeeklyChest'
import { Mascot } from '@/components/ui/Mascot'
import { getStreakHeat } from '@/lib/streakHeat'
import { getStreakTier } from '@/lib/streakTierRewards'
import { shareStreak } from '@/utils/streakShare'
import ChestItemPrize from '@/components/avatar/chest/ChestItemPrize'
import ChestPartOdds from '@/components/avatar/chest/ChestPartOdds'
import { isChestItemDrop, weeklyChestSource } from '@/lib/avatar/chestDrops'

const TIER_COLORS: Record<string, string> = {
  bronze: 'text-amber-500',
  silver: 'text-slate-300',
  gold:   'text-neo-yellow',
}

// Tier-specific glow halo (rgba so we can blend into a radial-gradient).
const TIER_HALO: Record<string, string> = {
  bronze: 'rgba(245,158,11,0.35)',  // amber-500
  silver: 'rgba(203,213,225,0.30)', // slate-300
  gold:   'rgba(122,162,255,0.45)',  // neo-yellow
}

const SOUNDS = {
  shake:   '/sounds/earthquake-shake.mp3',
  open:    '/sounds/chest-open.mp3',
  coins:   '/sounds/coin-cascade.mp3',
  fanfare: '/sounds/victory-fanfare.mp3',
  ping:    '/sounds/xp-sparkle.mp3',
} as const

// Per-sound volumes — shake stays quiet so it doesn't drown the fanfare;
// fanfare gets pushed up because it's the celebratory peak.
function playSound(src: string, volume = 0.5) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const a = new Audio(getAssetUrl(src))
  a.volume = Math.max(0, Math.min(1, volume))
  a.play().catch(() => {})
}

interface Props {
  chest: PendingChest
  /**
   * The player's day streak, used for the heat backdrop and the share card.
   * Optional because this modal is mounted from several surfaces; without it
   * the reward still renders, just without the brag.
   */
  streak?: number
  onClose: () => void
}

export default function WeeklyChestModal({ chest, streak = 0, onClose }: Props) {
  const { t, language } = useLanguage()
  const chestRef = useRef<HTMLDivElement>(null)
  const raysRef = useRef<HTMLDivElement>(null)
  const haloRef = useRef<HTMLDivElement>(null)
  const revealRef = useRef<HTMLDivElement>(null)
  const coinNumberRef = useRef<HTMLSpanElement>(null)
  const [canClose, setCanClose] = useState(false)
  const [coinCount, setCoinCount] = useState(0)
  const [sharing, setSharing] = useState(false)

  // Heat comes from the STREAK, not the chest tier: the chest tier reflects how
  // well the week was played, the streak reflects how long the habit has held —
  // and it is the streak the player shares.
  const heat = getStreakHeat(streak)
  const tierId = getStreakTier(streak)?.id ?? 'starting'

  const handleShare = () => {
    if (sharing) return
    setSharing(true)
    void shareStreak({ streak, tierId, t, lang: language }).finally(() => setSharing(false))
  }

  const tierKey = chest.tier.charAt(0).toUpperCase() + chest.tier.slice(1)
  const tierLabel = t(`daily.weeklyChest.tier${tierKey}`)
  const freezes = chest.freezes ?? 0
  const freezeKey = freezes === 1
    ? 'daily.weeklyChest.freezesGranted'
    : 'daily.weeklyChest.freezesGrantedPlural'

  useEffect(() => {
    if (typeof window === 'undefined') { setCanClose(true); setCoinCount(chest.coins); return }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) { setCanClose(true); setCoinCount(chest.coins); return }

    let counterInterval: ReturnType<typeof setInterval> | null = null

    playSound(SOUNDS.shake, 0.35)

    // Safety net: if the timeline stalls (throttled background tab, low-end
    // device) the player must never be trapped behind an unclosable overlay.
    const fallbackClose = setTimeout(() => setCanClose(true), 6000)

    const tl = gsap.timeline()

    // Act 1 — shake/suspense (0–0.84s)
    tl.to(chestRef.current, { rotation: 5, duration: 0.12, yoyo: true, repeat: 6, ease: 'none' })

    // Act 2 — burst + coins (0.84–1.44s)
    .add(() => {
      playSound(SOUNDS.open, 0.75)
      triggerHaptic('heavy')
    })
    .to(chestRef.current, { y: -200, rotation: -45, opacity: 0, duration: 0.5, ease: 'power2.out' })
    .fromTo(raysRef.current, { scale: 0, opacity: 0.85 }, { scale: 3, opacity: 0, duration: 0.6 }, '<')
    // Fade the persistent tier halo in as the chest opens — fills the void
    // the chest leaves so the reveal doesn't sit on dead space.
    .fromTo(haloRef.current, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, '<')
    .add(() => playSound(SOUNDS.coins, 0.6), '-=0.3')

    // Act 3 — reveal (1.44s onward)
    .add(() => playSound(SOUNDS.fanfare, 0.85))
    .from(revealRef.current!.children, { scale: 0, ease: 'back.out(1.7)', stagger: 0.18, duration: 0.45 })
    // Start the coin counter slightly after the reveal stagger begins so the
    // number is already visible when it starts ticking.
    .add(() => {
      let n = 0
      const step = Math.max(1, Math.ceil(chest.coins / 30))
      counterInterval = setInterval(() => {
        n = Math.min(n + step, chest.coins)
        setCoinCount(n)
        if (n >= chest.coins) {
          if (counterInterval) { clearInterval(counterInterval); counterInterval = null }
          // Punch the number for a satisfying finish + soft ping.
          if (coinNumberRef.current) {
            gsap.fromTo(
              coinNumberRef.current,
              { scale: 1.25 },
              { scale: 1, duration: 0.35, ease: 'back.out(2)' }
            )
          }
          playSound(SOUNDS.ping, 0.5)
          triggerHaptic('success')
        }
      }, 40)
    }, '-=0.6')
    .add(() => setCanClose(true), '+=0.4')

    return () => {
      clearTimeout(fallbackClose)
      tl.kill()
      if (counterInterval) clearInterval(counterInterval)
    }
  }, [chest.coins])

  // Modal opened (mount-time event)
  useEffect(() => {
    posthog.capture('growth:weekly_chest_modal_open', {
      tier: chest.tier,
      coins: chest.coins,
      streak,
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Close on Escape — only after the reveal is done.
  useEffect(() => {
    if (!canClose) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [canClose, onClose])

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canClose) return
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('daily.weeklyChest.title')}
      onClick={handleBackdropClick}
      data-testid="chest-backdrop"
      // z-80 + scroll: with the avatar part the reward is taller than a phone,
      // and it must sit above the bottom tab bar (same layer as the daily box).
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto backdrop-blur-md"
      style={{
        // Hardcoded dark base under the tier tint — pitfall Class 5: a
        // lazy-mounted fullscreen overlay must never use a cream/dark pair.
        background: `radial-gradient(circle at 50% 40%, ${heat.from}cc 0%, rgba(26,26,46,0.92) 70%)`,
      }}
    >
      <div className="relative m-auto flex flex-col items-center gap-4 px-6 py-8 max-w-sm w-full">
        {/* Persistent tier-colored halo behind the rewards — fades in during burst, stays. */}
        <div
          ref={haloRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            opacity: 0,
            background: `radial-gradient(circle at 50% 45%, ${TIER_HALO[chest.tier]} 0%, transparent 65%)`,
          }}
        />

        {/* Burst rays — momentary explosion when the chest opens. */}
        <div
          ref={raysRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none rounded-full"
          style={{ background: 'conic-gradient(from 0deg, transparent 0deg, rgba(122,162,255,0.14) 20deg, transparent 40deg, rgba(122,162,255,0.14) 60deg, transparent 80deg, rgba(122,162,255,0.14) 100deg, transparent 120deg, rgba(122,162,255,0.14) 140deg, transparent 160deg, rgba(122,162,255,0.14) 180deg, transparent 200deg, rgba(122,162,255,0.14) 220deg, transparent 240deg, rgba(122,162,255,0.14) 260deg, transparent 280deg, rgba(122,162,255,0.14) 300deg, transparent 320deg, rgba(122,162,255,0.14) 340deg, transparent 360deg)' }}
        />

        {/* The chest that shakes then flies off. Mascot-styled art so the gift
            screen matches the rest of the character work. */}
        {/* Overlays the reveal hero instead of taking its own row: it flies off
            anyway, and stacked it pushed the reward below the fold on phones. */}
        <div ref={chestRef} className="absolute top-8 inset-x-0 z-10 flex justify-center pointer-events-none motion-reduce:hidden">
          <Mascot variant="streakChestClosed" size="lg" animated={false} alt="" />
        </div>

        <div ref={revealRef} className="flex flex-col items-center gap-3 relative z-10">
          {/* Reveal hero: the mascot bursting out of the open chest. */}
          <Mascot variant="streakChestOpen" size="lg" animated alt="" />

          {/* Tier subtitle */}
          <p className={cn('font-neo-display font-black text-xs uppercase tracking-[0.2em] opacity-80', TIER_COLORS[chest.tier])}>
            {tierLabel} {t('daily.weeklyChest.title')}
          </p>

          {/* Prize hero name */}
          {chest.labelKey ? (
            <p
              data-testid="chest-prize-label"
              className="font-neo-display font-black text-2xl text-neo-white uppercase tracking-wider text-center leading-tight"
            >
              {t(chest.labelKey)}
            </p>
          ) : null}

          {/* Coin count — punch animates at end of tick */}
          <div className="flex items-center gap-2 mt-1">
            <Coins className={cn('w-9 h-9', TIER_COLORS[chest.tier])} />
            <span
              ref={coinNumberRef}
              className={cn(
                'font-neo-display font-black text-5xl tabular-nums origin-center',
                TIER_COLORS[chest.tier]
              )}
            >
              +{safeToLocaleString(coinCount, language)}
            </span>
          </div>

          {/* The headline prize: an avatar part or a skin / theme, rarity first. */}
          {isChestItemDrop(chest.part) ? (
            <div className="w-full flex flex-col items-center gap-1.5">
              <ChestItemPrize drop={chest.part} source={weeklyChestSource(chest.tier)} autoReveal={canClose} />
              <ChestPartOdds source={weeklyChestSource(chest.tier)} className="text-center" />
            </div>
          ) : null}

          {/* Freeze chip (only if granted) */}
          {freezes > 0 ? (
            <div
              data-testid="chest-freeze-bonus"
              className="flex items-center gap-2 px-3 py-1.5 rounded-neo border-2 border-neo-black bg-neo-cyan/15 shadow-hard-sm"
            >
              <Snowflake className="w-5 h-5 text-neo-cyan" />
              <span className="font-neo-display font-black text-sm text-neo-cyan">
                {t(freezeKey).replace('{n}', String(freezes))}
              </span>
            </div>
          ) : null}

          {/* Badge medallion */}
          <div className="flex items-center gap-3 mt-1 opacity-90">
            <Award className={cn('w-5 h-5', TIER_COLORS[chest.tier])} />
            <Image
              src={`/badges/weekly/badge-weekly-${chest.tier}.jpg`}
              alt={`${chest.tier} badge`}
              width={44}
              height={44}
              className="rounded-full border-2 border-neo-black shadow-hard"
              unoptimized
            />
          </div>
        </div>

        {/* aria-live announcement so screen readers hear the prize once it's revealed. */}
        <div className="sr-only" aria-live="polite">
          {canClose
            ? `${tierLabel} ${t('daily.weeklyChest.title')} — ${chest.labelKey ? t(chest.labelKey) + ', ' : ''}+${safeToLocaleString(chest.coins, language)} coins${freezes > 0 ? `, +${safeToLocaleString(freezes, language)} streak ${freezes === 1 ? 'freeze' : 'freezes'}` : ''}`
            : ''}
        </div>

        {canClose && streak > 0 && (
          <button
            type="button"
            data-testid="chest-share-button"
            onClick={handleShare}
            disabled={sharing}
            className="mt-3 flex items-center gap-1.5 px-5 py-2 rounded-neo border-2 border-black bg-neo-white text-neo-navy font-neo-display font-black text-sm shadow-hard active:shadow-hard-pressed active:translate-y-px relative z-10 uppercase tracking-wider disabled:opacity-70"
          >
            {sharing
              ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              : <Share2 className="w-4 h-4" aria-hidden="true" />}
            {t('daily.streakShare.button', 'Show it off')}
          </button>
        )}

        {canClose && (
          <button
            type="button"
            data-testid="chest-continue-button"
            onClick={onClose}
            autoFocus
            className="mt-3 flex items-center gap-1.5 px-5 py-2 rounded-neo border-2 border-black bg-neo-yellow text-neo-navy font-neo-display font-black text-sm shadow-hard active:shadow-hard-pressed active:translate-y-px relative z-10 uppercase tracking-wider"
          >
            <Sparkles className="w-4 h-4" />
            {t('common.tapToContinue')}
          </button>
        )}

        {/* Small dismiss "x" — also gated on canClose for symmetry with Escape/backdrop. */}
        {canClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.tapToContinue')}
            className="absolute top-2 end-2 p-1 rounded-full text-neo-white hover:text-neo-white z-10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  )
}
