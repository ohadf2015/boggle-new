/**
 * First-paint namespaces for the locale-root landing HTML.
 *
 * The full hashed catalogue is ~540KiB and is loaded beforeInteractive on
 * every page today — that is the largest first-party main-thread cost on `/en`
 * vs wordle.at (bootup 14s vs 2s). Landing only needs chrome + hero copy.
 *
 * Fat namespaces used for one footer/education teaser key (education ~62KiB,
 * legal ~30KiB) are grafted via LANDING_EXTRA_KEYS instead of copied whole.
 */
export const LANDING_NAMESPACES = [
  'name',
  'direction',
  'flag',
  'logo',
  'landing',
  // Fresh-visitor homepage copy (components/landing/fresh/*), generated into
  // translations/*.js by the homepage gauntlet merge.
  'homeFresh',
  'homePlay',
  // Quick-loop copy on the home (freezes, daily Play pill, weekly board, More).
  'quickLoop',
  'nav',
  'common',
  'footer',
  'home',
  'wotd',
  'presence',
  'cookieConsent',
  'androidAppPromo',
  'offline',
  'errors',
  'error',
  'notFound',
  'auth',
  'onboarding',
  'profile',
  'settings',
  'daily',
  'dailyMissions',
  'quests',
  'friends',
  'notifications',
  'gift',
  // Holiday event card + holiday avatar parts render on the home page (Dec windows).
  'holiday',
  'season',
  'xp',
  'music',
  'calendar',
  'support',
  'streakBar',
  'leaderboard',
  'newsletter',
  'validation',
  'email',
  'joinView',
  'ugc',
  'bugReport',
  'languages',
  'share',
  'newModes',
  // VersionChecker toast ("New version available" / "Refresh") mounts on every
  // page, including the landing before the full catalogue upgrades in.
  'system',
  'pwa',
  'avatarBuilder',
  // Email unsubscribe links open the Android app on the landing subset and route
  // straight to /unsubscribe; its copy painted as raw keys (2026-12-18).
  'unsubscribe',
] as const;

export const LANDING_EXTRA_KEYS = [
  'revealUnlock.profileEntry',
  'revealUnlock.levelShort',
  // Island names on /daily, painted by a home → /daily navigation before the full catalogue lands.
  'wordWheel.hub.wordWheelQuest',
  'wordWheel.hub.wordWheelDesc',
  'connections.daily.questTitle',
  'connections.daily.questDesc',
  'wordTower.daily.questTitle',
  'wordTower.daily.questDesc',
  'quickPlay.solo.title',
  'quickPlay.solo.play',
  'quickPlay.solo.mode.classic',
  'quickPlay.solo.mode.blast',
  'quickPlay.solo.mode.word-hunt',
  'quickPlay.solo.mode.wheel-rush',
  'education.home.badge_promo',
  'education.home.badge_student',
  'education.home.badge_teacher',
  'education.home.promo_cta',
  'education.home.promo_line',
  'education.home.join_cta',
  'education.home.promo_subtitle',
  'education.home.promo_title',
  'education.home.student_cta',
  'education.home.student_subtitle',
  'education.home.student_title',
  'education.home.teacher_cta',
  'education.home.teacher_subtitle',
  'education.home.teacher_title',
  'education.home.trial_ended',
  'education.nav.section',
  'education.nav.forTeachers',
  'education.nav.myClassroom',
  // Mode cards (lib/landing/modeMeta.ts) whose namespace is too fat to ship whole.
  'crossword.name',
  'crossword.tagline',
  'wordcraft.modeTitle',
  'wordcraft.modeDesc',
  'wordTower.cardTitle',
  'wordTower.cardDesc',
  'wordTowerV2.cardTitle',
  'wordTowerV2.cardDesc',
  'sitemap.wordWheel',
  // Home streak flame, week strip, at-risk pill and freeze shop (components/streak).
  'dailyStreak.badge',
  'dailyStreak.flame',
  'dailyStreak.dayMoment',
  // New-modes spotlight loot peek (components/landing/LootPeek.tsx) names real loot.
  'adventurePlay.relic',
  'wordTowerV2.chest.tier',
  // /multiplayer hydrates on this subset (heavy game path); its SSR'd entry screen must resolve here.
  'mpUi.entry',
  'mpUi.shell',
  'multiplayerFlow.roomList',
  'mp.quality.reconnecting',
  'legal.copyright',
  'legal.privacyPolicy',
  'legal.refundPolicy',
  'legal.termsOfService',
  'legal.title',
  // AvatarBuilderModal children outside avatarBuilder (homepage avatar editor).
  'avatar.dailyPart.lobbyCta',
  'avatar.dailyPart.title',
  'avatarChest.chestOnly',
  'avatarChest.chestOnlyHint',
  'progression.unlock.atLevel',
  'progression.unlock.upNext',
  // Cosmetic unlock toast (useUnlockNotifier runs on the home and keeps the `t` it fired with).
  'cosmetics.unlockedLabel',
  'cosmetics.equipCta',
  'cosmetics.items',
] as const;
