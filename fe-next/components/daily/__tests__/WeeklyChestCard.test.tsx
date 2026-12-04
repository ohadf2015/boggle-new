import { render, screen, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const capture = vi.hoisted(() => vi.fn())
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture } }))

const mockUseWeeklyChest = vi.fn()

vi.mock('@/hooks/useWeeklyChest', () => ({
  useWeeklyChest: () => mockUseWeeklyChest(),
}))

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string) => k,
    isRTL: false,
    language: 'en',
    dir: 'ltr',
  }),
}))

vi.mock('gsap', () => ({
  __esModule: true,
  default: {
    to: vi.fn().mockReturnValue({ kill: vi.fn() }),
    from: vi.fn().mockReturnValue({ kill: vi.fn() }),
  },
}))

vi.mock('framer-motion', () => ({
  __esModule: true,
  m: new Proxy(
    {},
    {
      get: (_t: unknown, prop: string) => {
        return ({ children, ...rest }: React.HTMLAttributes<HTMLElement>) => {
          const React = require('react')
          return React.createElement(prop, rest, children)
        }
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
}))

vi.mock('@/components/avatar/chest/ChestPartPrize', () => ({
  __esModule: true,
  default: ({ drop }: { drop: { key: string } }) => <div data-testid="part-prize">{drop.key}</div>,
}))

import WeeklyChestCard from '../WeeklyChestCard'

const defaultMockData = {
  loading: false,
  daysCompleted: 4,
  completedDates: ['2026-05-09', '2026-05-10', '2026-05-11', '2026-05-12'],
  cycleStart: '2026-05-09',
  cycleNumber: 1,
  isClaimable: false,
  pendingChest: null,
  projectedTier: 'silver' as const,
  weekScore: 55,
  claim: vi.fn(),
  refresh: vi.fn(),
}

describe('WeeklyChestCard', () => {
  beforeEach(() => {
    mockUseWeeklyChest.mockReturnValue(defaultMockData)
  })

  it('renders title', () => {
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.getByText('daily.weeklyChest.title')).toBeTruthy()
  })

  it('does not show claim button when not claimable', () => {
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.queryByText('daily.weeklyChest.claimButton')).toBeNull()
  })

  it('reserves its space with a placeholder while loading (no pop-in below)', () => {
    mockUseWeeklyChest.mockReturnValue({
      loading: true,
      daysCompleted: 0,
      completedDates: [],
      cycleStart: '',
      cycleNumber: 1,
      isClaimable: false,
      pendingChest: null,
      claim: vi.fn(),
      refresh: vi.fn(),
    })

    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.getByTestId('weekly-chest-placeholder')).toBeTruthy()
    expect(screen.queryByText('daily.weeklyChest.title')).toBeNull()
  })

  it('fills one chunky cell per counted day out of five, from the same server count as the chest', () => {
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    const cells = screen.getAllByTestId('chest-cell')
    expect(cells).toHaveLength(5)
    expect(cells.filter((c) => c.getAttribute('data-filled') === 'true')).toHaveLength(4)
  })

  it('shows no second week strip or freeze box: those live on the streak card above', () => {
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.queryByTestId('chest-dots')).toBeNull()
    expect(screen.queryByText(/MON|TUE|SUN/)).toBeNull()
  })

  it('displays days remaining text when not claimable', () => {
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    const text = screen.getByText((content) =>
      content.includes('daily.weeklyChest.daysRemaining')
    )
    expect(text).toBeTruthy()
  })

  it('renders a tier chest image thumbnail', () => {
    mockUseWeeklyChest.mockReturnValue({
      ...defaultMockData,
      pendingChest: { tier: 'gold', coins: 600, badgeId: 'b' },
    })
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    const img = screen.getByTestId('chest-tier-thumb') as HTMLImageElement
    expect(img).toBeTruthy()
    expect(img.getAttribute('src') || '').toContain('chest-gold')
  })

  it('shows the projected-tier chest image when there is no pending chest', () => {
    // projectedTier drives the thumbnail pre-claim — no more misleading hardcoded silver
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    const img = screen.getByTestId('chest-tier-thumb') as HTMLImageElement
    expect(img.getAttribute('src') || '').toContain('chest-silver')
  })

  it('reflects a gold projected tier in the chest thumbnail', () => {
    mockUseWeeklyChest.mockReturnValue({ ...defaultMockData, projectedTier: 'gold' })
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    const img = screen.getByTestId('chest-tier-thumb') as HTMLImageElement
    expect(img.getAttribute('src') || '').toContain('chest-gold')
  })

  it('opens the explainer modal when the chest is clicked', async () => {
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.queryByText('daily.weeklyChest.info.streakReset')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'daily.weeklyChest.info.title' }))
    expect(await screen.findByText('daily.weeklyChest.info.streakReset')).toBeTruthy()
  })

  it('renders a progress bar with the correct aria value', () => {
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    const bar = screen.getByTestId('chest-progress-bar')
    expect(bar.getAttribute('aria-valuenow')).toBe('4')
    expect(bar.getAttribute('aria-valuemax')).toBe('5')
  })

  it('shows the day counter pill as N/5', () => {
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.getByTestId('chest-day-counter').textContent).toBe('4/5')
  })

  it('never renders the literal string "undefined" or "NaN"', () => {
    // Simulate a broken/error API response that leaks through the hook layer.
    mockUseWeeklyChest.mockReturnValue({
      loading: false,
      daysCompleted: undefined as unknown as number,
      completedDates: [],
      cycleStart: '',
      cycleNumber: 1,
      isClaimable: false,
      pendingChest: null,
      claim: vi.fn(),
      refresh: vi.fn(),
    })
    const { container } = render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(container.textContent || '').not.toMatch(/undefined|NaN/)
    expect(screen.getByTestId('chest-day-counter').textContent).toBe('0/5')
    expect(screen.getByTestId('chest-progress-bar').getAttribute('aria-valuenow')).toBe('0')
  })

  it('clamps daysCompleted above 5 to 5 so the bar never overflows', () => {
    mockUseWeeklyChest.mockReturnValue({
      ...defaultMockData,
      daysCompleted: 42,
    })
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.getByTestId('chest-day-counter').textContent).toBe('5/5')
    expect(screen.getByTestId('chest-progress-bar').getAttribute('aria-valuenow')).toBe('5')
  })

  describe('claim flow', () => {
    const claimable = { ...defaultMockData, daysCompleted: 7, isClaimable: true, claiming: false, claimError: false }

    it('calls onChestClaimed with the result on success', async () => {
      const chest = { tier: 'gold', coins: 600, badgeId: 'b' }
      const claim = vi.fn().mockResolvedValue(chest)
      const onChestClaimed = vi.fn()
      mockUseWeeklyChest.mockReturnValue({ ...claimable, claim })
      render(<WeeklyChestCard onChestClaimed={onChestClaimed} />)
      fireEvent.click(screen.getByText('daily.weeklyChest.claimButton'))
      await Promise.resolve()
      await Promise.resolve()
      expect(onChestClaimed).toHaveBeenCalledWith(chest)
    })

    it('disables the claim button while a claim is in flight', () => {
      mockUseWeeklyChest.mockReturnValue({ ...claimable, claiming: true })
      render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
      const btn = screen.getByText('daily.weeklyChest.claimButton').closest('button') as HTMLButtonElement
      expect(btn.disabled).toBe(true)
      expect(btn.getAttribute('aria-busy')).toBe('true')
    })

    it('does not invoke claim when the button is clicked while claiming', () => {
      const claim = vi.fn()
      mockUseWeeklyChest.mockReturnValue({ ...claimable, claiming: true, claim })
      render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
      fireEvent.click(screen.getByText('daily.weeklyChest.claimButton'))
      expect(claim).not.toHaveBeenCalled()
    })

    it('shows a translated error message when the claim failed', () => {
      mockUseWeeklyChest.mockReturnValue({ ...claimable, claimError: true })
      render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
      const alert = screen.getByRole('alert')
      expect(alert.textContent).toBe('daily.weeklyChest.claimError')
    })

    it('says the chest is ready, not how many days are left', () => {
      mockUseWeeklyChest.mockReturnValue(claimable)
      render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
      expect(screen.getByTestId('chest-status').textContent).toBe('daily.weeklyChest.claimReady')
    })

    it('shows no error message by default', () => {
      mockUseWeeklyChest.mockReturnValue(claimable)
      render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
      expect(screen.queryByRole('alert')).toBeNull()
    })
  })

  describe('card_seen impression', () => {
    let observed: ((entries: { isIntersecting: boolean }[]) => void) | null = null
    const RealIO = (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver
    beforeEach(() => {
      capture.mockClear()
      observed = null
      ;(globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = class {
        constructor(cb: (entries: { isIntersecting: boolean }[]) => void) { observed = cb }
        observe() {}
        disconnect() {}
      }
    })
    afterEach(() => {
      ;(globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = RealIO
    })

    it('fires nothing while the chest data is still loading', () => {
      mockUseWeeklyChest.mockReturnValue({ ...defaultMockData, loading: true })
      render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
      expect(capture).not.toHaveBeenCalled()
    })

    it('fires once, with the real progress, when the card scrolls into view', () => {
      render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
      expect(capture).not.toHaveBeenCalled()
      act(() => { observed?.([{ isIntersecting: true }]) })
      act(() => { observed?.([{ isIntersecting: true }]) })
      expect(capture).toHaveBeenCalledTimes(1)
      expect(capture).toHaveBeenCalledWith('growth:weekly_chest_card_seen', expect.objectContaining({ daysCompleted: 4, projectedTier: 'silver' }))
    })
  })

  it('shows the opened chest and its avatar part after claiming', () => {
    mockUseWeeklyChest.mockReturnValue({
      ...defaultMockData,
      openedChest: { tier: 'silver', coins: 300, badgeId: 'b', part: { key: 'hair:flame', category: 'hair', partId: 'flame', rarity: 'epic', duplicate: false, refundCoins: 0 } },
    })
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.getByTestId('chest-opened')).toBeTruthy()
    expect(screen.getByTestId('part-prize').textContent).toBe('hair:flame')
  })

  it('once this week\'s chest is opened, says so instead of "0 days left", and drops the teaser', () => {
    mockUseWeeklyChest.mockReturnValue({
      ...defaultMockData,
      daysCompleted: 5,
      openedChest: { tier: 'silver', coins: 300, badgeId: 'b', cycleStart: '2026-05-09', part: { key: 'hair:flame', category: 'hair', partId: 'flame', rarity: 'epic', duplicate: false, refundCoins: 0 } },
    })
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.getByTestId('chest-status').textContent).toBe('daily.weeklyChest.openedTitle')
    expect(screen.queryByText((c) => c.includes('daysRemaining'))).toBeNull()
    expect(screen.getByTestId('chest-opened').getAttribute('data-week')).toBe('this')
    expect(screen.queryByTestId('chest-part-teaser')).toBeNull()
  })

  it('on a new week, labels the still-shown opened chest as last week\'s and keeps counting this week', () => {
    mockUseWeeklyChest.mockReturnValue({
      ...defaultMockData,
      daysCompleted: 1,
      cycleStart: '2026-05-16',
      openedChest: { tier: 'gold', coins: 600, badgeId: 'b', cycleStart: '2026-05-09' },
    })
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.getByTestId('chest-status').textContent).toBe('daily.weeklyChest.daysRemaining')
    expect(screen.getByTestId('chest-opened').getAttribute('data-week')).toBe('last')
    expect(screen.getByText('daily.weeklyChest.lastWeekOpened')).toBeTruthy()
    expect(screen.getByTestId('chest-day-counter').textContent).toBe('1/5')
  })

  it('hides the opened state while a chest is still claimable', () => {
    mockUseWeeklyChest.mockReturnValue({ ...defaultMockData, isClaimable: true, openedChest: null })
    render(<WeeklyChestCard onChestClaimed={vi.fn()} />)
    expect(screen.queryByTestId('chest-opened')).toBeNull()
  })
})
