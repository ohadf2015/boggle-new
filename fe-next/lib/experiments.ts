/**
 * Experiment registry — single source of truth for PostHog A/B tests.
 *
 * Adding an experiment:
 *   1. Add a new key to EXPERIMENTS below with `variants` + `default` + `description`.
 *   2. Mirror the flag in PostHog UI (same key, same variant names) and set rollout.
 *   3. Read it via `useExperiment('your-key')`. The hook is type-safe — TS infers
 *      the variant union and `default` is auto-applied when SDK isn't loaded yet.
 *
 * Naming: kebab-case keys, semantic version suffix when iterating
 *   (e.g. `signup-prompt-copy-v2` once v1 is concluded).
 */

export interface ExperimentConfig<V extends readonly string[]> {
  readonly variants: V;
  readonly default: V[number];
  readonly description: string;
  /**
   * Optional per-email override. When the currently identified PostHog
   * user matches a key here, that variant is forced regardless of the
   * remote flag value. Lowercase the keys — lookup is case-insensitive.
   * Use sparingly: dev/QA pilots, single-user previews, internal demos.
   */
  readonly forceVariantByEmail?: Readonly<Record<string, V[number]>>;
}

function defineExperiment<V extends readonly string[]>(
  cfg: ExperimentConfig<V>,
): ExperimentConfig<V> {
  return cfg;
}

export const EXPERIMENTS = {
  /**
   * Practice picker locked-tile tap feedback. Hypothesis: a locked tile is a
   * native `disabled` button — a tap on it dispatches nothing, which is a
   * dead click PostHog's rage-click detector flags (student lesson page,
   * reach=12/24h). feedback = the tile stays tappable and toasts the unlock
   * reason instead of doing nothing; control = unchanged silent disabled tile.
   */
  'exp-edu-locked-tile-feedback-v1': defineExperiment({
    variants: ['control', 'feedback'] as const,
    default: 'control',
    description:
      'Practice picker locked tile tap. control = native disabled, silent. feedback = tappable, toasts the unlock reason. Targets rage/dead-clicks on /student/lessons/[id].',
  }),

  /**
   * Word Wheel drag-hint coachmark. Hypothesis: the wheel's drag-to-spell
   * mechanic is not tap-discoverable → confused/idle players rage-click and
   * abandon (PostHog: word-wheel is the most rage-clicked SP surface). The
   * drag-hint arm surfaces the animated "swipe to spell" coachmark after a
   * short idle; control shows nothing. Win = higher word-wheel completion /
   * lower abandonment. Auto-suppresses once a word is found.
   */
  'exp-wordwheel-drag-hint-v1': defineExperiment({
    variants: ['control', 'drag-hint'] as const,
    default: 'control',
    description:
      'Word Wheel idle drag-hint coachmark. control = no hint, drag-hint = animated "swipe to spell" coachmark after idle. Targets the wheel rage-click/abandonment problem.',
  }),

  /**
   * Word Wheel Submit tap on a <3-letter word. Hypothesis: the wheel letters
   * and action bar are deliberately excluded from rage-click detection
   * (`data-feedback-ignore-rage`) because rapid taps are normal gameplay —
   * but today a too-short word makes Submit a genuinely dead `disabled`
   * button, which is the one tap on that bar that SHOULD count as friction.
   * shake = keep Submit tappable in that state, shake it + log the attempt;
   * control = unchanged silent disabled button. Targets he/daily/word-wheel
   * rage-clicks (top PostHog priority). Conversion = wordwheel_short_word_tap
   * rate falls session-over-session; guardrail = word-wheel completion rate stable.
   */
  'exp-wordwheel-short-word-feedback-v1': defineExperiment({
    variants: ['control', 'shake'] as const,
    default: 'control',
    description:
      'Word Wheel Submit tap while built word is <3 letters. control = silent disabled button. shake = stays tappable, shakes + logs wordwheel_short_word_tap. Targets he/daily/word-wheel rage-clicks.',
  }),

  /**
   * First-win signup-modal CTA copy. Hypothesis: value-prop copy
   * outperforms generic "Save Your Progress" by surfacing the concrete
   * benefit (track streak, unlock daily). Conversion = signup_completed
   * within session of first impression.
   */
  'signup-prompt-cta-copy': defineExperiment({
    variants: ['control', 'urgency', 'value-prop'] as const,
    // t_4833c3cd: value-prop is the clearer CTA; make it the shipped default
    // while control/urgency remain available for PostHog holdout.
    default: 'value-prop',
    description:
      'First-win signup modal CTA wording. control = legacy copy, urgency = "Don\'t lose your streak", value-prop = "Track progress + unlock daily challenges" (default after t_4833c3cd).',
  }),

  /**
   * Post-game signup prompt friction (t_4833c3cd). Host-filtered
   * signup_prompt_shown → signup_completed was ~1.13% (4/155) after #897+#953.
   * Hypothesis: the blocking Dialog auth-wall over the win moment drives
   * reflex dismiss; a non-blocking value-first sheet + faster peak timing
   * lifts completion without new event names.
   * Conversion = growth:signup_completed / growth:signup_prompt_shown.
   */
  'signup-prompt-friction-v1': defineExperiment({
    variants: ['control', 'soft-sheet'] as const,
    default: 'soft-sheet',
    description:
      'Post-game signup prompt surface (t_4833c3cd). control = blocking Dialog + 3.5s delay (legacy). soft-sheet = non-blocking bottom sheet, value before OAuth, 1.5s peak timing. Conversion = growth:signup_completed / growth:signup_prompt_shown.',
  }),

  /**
   * Daily landing hero CTA emphasis. /he/daily already 20% CTR; can we
   * lift it further by varying mascot pose / score-tease vs control.
   * Conversion = daily_started.
   */
  'daily-hero-cta-style': defineExperiment({
    variants: ['control', 'mascot-front', 'score-tease'] as const,
    default: 'control',
    description:
      'Daily challenge landing hero treatment. control = current, mascot-front = mascot leads above CTA, score-tease = preview today\'s top score teaser.',
  }),

  /* CONCLUDED 2026-07-25 — `wordhunt-crosspromo-position` (wheel CTA above vs
     below the leaderboard) is gone: the primary CTA is now sticky-pinned to
     the bottom of the results scrollport, so both arms rendered identically.
     `cross_promo_click` no longer carries `experiment_variant`. */

  /**
   * Boost picker grid order. Hypothesis: top-of-grid placement biases
   * claim rate. Test whether putting scoreMultiplier (offensive) or
   * freezeTime (defensive) first lifts overall boost_claim_completed
   * vs the historical order (control).
   * Conversion: boost_claim_completed / boost_picker_opened.
   */
  'boost-picker-order': defineExperiment({
    variants: ['control', 'score-first', 'freeze-first'] as const,
    default: 'control',
    description:
      'Boost picker grid order. control = BOOST_TYPES order, score-first = scoreMultiplier first, freeze-first = freezeTime first. Affects boost_claim_completed rate.',
  }),

  /**
   * Blast v2 redesign flag. Controls rollout of new Blast game engine
   * with updated mechanics, UI, and level generation pipeline.
   */
  'blast.v2': defineExperiment({
    variants: ['control', 'v2'] as const,
    default: 'control',
    description: 'Blast v2 redesign rollout — new engine + rendering (control = legacy, v2 = new)',
  }),

  /**
   * Multi-game signup nudge threshold (existing experiment lifted into
   * registry for type safety). Match the live PostHog flag exactly.
   */
  'mp-signup-nudge-threshold': defineExperiment({
    variants: ['after-1st-game', 'after-2nd-game', 'after-3rd-game'] as const,
    default: 'after-2nd-game',
    description:
      'Multiplayer signup nudge — how many MP games before prompting guest to sign up.',
  }),

  /**
   * MP signup nudge copy + toast suppression. Driven by 28d PostHog data
   * showing the post-sheet toast (`trigger: mp_toast`) fired 58 times and
   * converted 0 — pure dismissal training. Sheet (`mp_sheet`) also 0/19,
   * but kept as the controlled experiment surface.
   *
   * Variants:
   * - `control` — current behavior: sheet at game 2 + toast at game 3+.
   * - `toast-disabled` — sheet only, no follow-up toast. Hypothesis: less
   *   dismissal training without losing signup signal.
   * - `value-prop` — sheet copy emphasizes "save your stats + climb
   *   leaderboard". Wired in MultiplayerSignupSheet (P2 spec).
   * - `social-proof` — sheet copy emphasizes "X players signed up this week".
   *   Wired in MultiplayerSignupSheet (P2 spec).
   *
   * Conversion = signup_completed within 30min of sheet impression.
   */
  'mp-signup-nudge-copy-v1': defineExperiment({
    variants: ['control', 'toast-disabled', 'value-prop', 'social-proof'] as const,
    default: 'control',
    description:
      'MP signup nudge copy + toast gate. control = sheet+toast (status quo, 0/77 converts in 28d). toast-disabled = sheet only. value-prop / social-proof = alternate sheet copy. Conversion = signup_completed within 30min of sheet impression.',
  }),

  /**
   * CrazyGames onboarding flow. Hypothesis: CG players bounce when
   * forced to pick a mode before seeing gameplay (CG ranks games on
   * 60s-survival rate). `autostart` deep-links straight into Word Hunt
   * SP; `quick-play` shows a single big "Play Now" button above mode
   * grid; `control` keeps the current landing.
   * Conversion = first_minute_retained where platform = crazygames.
   */
  'cg-onboarding-flow': defineExperiment({
    variants: ['control', 'quick-play', 'autostart'] as const,
    default: 'control',
    description:
      'CrazyGames first-paint flow. control = current landing, quick-play = single Play Now CTA above mode grid, autostart = skip landing, deep-link to Word Hunt SP.',
  }),

  /**
   * CrazyGames replay-CTA prominence. Drives plays-per-session — the
   * second CG ranking lever after first-minute survival. Tests whether
   * a pulsing/oversized "Play Again" lifts replay vs the default button.
   * Conversion = next_game_started / game_completed within 30s.
   */
  'cg-replay-cta-style': defineExperiment({
    variants: ['control', 'pulse', 'oversized'] as const,
    default: 'control',
    description:
      'Replay CTA on results screen for CrazyGames. control = current button, pulse = animate-neo-wobble + glow, oversized = 1.5x scale w/ mascot. Drives plays/session.',
  }),

  /**
   * Rewarded-ad revive offer. When player runs out of time / fails a
   * level, offer "Watch ad → +30s / continue". Hypothesis: lifts both
   * session length AND ad-completion-rate without harming retention.
   * Conversion = ad_completed where placement = revive.
   */
  'cg-rewarded-revive': defineExperiment({
    variants: ['off', 'on'] as const,
    default: 'off',
    description:
      'Offer rewarded-ad revive (+30s or continue) on timeout/fail screens. on = show prompt, off = skip. Measures ad-completion lift vs retention impact.',
  }),

  /**
   * Difficulty ramp for first-time CG players. CG players are mostly
   * casual — too-hard first board → bounce. `easy-first-3` forces an
   * easier letter set + longer timer for first 3 games of a CG session;
   * `control` uses the standard board generator.
   * Conversion = first_minute_retained AND session_depth_milestone(3).
   */
  'cg-difficulty-ramp': defineExperiment({
    variants: ['control', 'easy-first-3'] as const,
    default: 'control',
    description:
      'Ease-in difficulty for first 3 games on CrazyGames. control = standard board, easy-first-3 = vowel-rich letter pool + +30s timer. Anti-bounce.',
  }),

  /**
   * Leaderboard tier position panel. Replaces the right-column block
   * of the user-rank card with a tier-rank + percentile + peer list.
   * Hypothesis: surfacing within-tier rank lifts time-on-leaderboard
   * and return rate vs the current global-rank-only treatment.
   * Conversion: tier_position_viewed + leaderboard session length.
   */
  'tier-position-panel': defineExperiment({
    variants: ['control', 'enabled'] as const,
    default: 'control',
    description:
      "Leaderboard user-rank card. control = current (global rank primary), enabled = TierPositionPanel mounted (tier-rank primary, peer list, percentile).",
  }),

  /**
   * Ranked multiplayer QUEUE CTA. Default off until replica-safe matchmaking
   * and explicit operator opt-in (PostHog + RANKED_MATCHMAKING_ENABLED).
   */
  'ranked-public-v1': defineExperiment({
    variants: ['on', 'off'] as const,
    // Default OFF: in-memory matchmaking is not replica-safe (Redis Socket.IO
    // adapter). Operators must flip PostHog to on AND set
    // RANKED_MATCHMAKING_ENABLED=true before public queue use.
    default: 'off',
    description:
      'Ranked multiplayer QUEUE CTA. Default off. on = show Ranked join for eligible signed-in players when remote flag allows. off = hide queue CTA (progress/league/MMR UI stays). Server also requires RANKED_MATCHMAKING_ENABLED=true — clients cannot bypass.',
  }),

  'mp.desktop-shell.v1': defineExperiment({
    variants: ['on', 'off'] as const,
    default: 'on',
    description:
      'Multiplayer desktop chassis kill-switch. on = MultiplayerDesktopShell mounts on desktop (default). off = legacy mobile-stacked layout. Flip to off via PostHog if Sentry warnings spike post-deploy. Not used for A/B traffic split.',
  }),

  /**
   * Blast Candy-Crush mechanics — per-mechanic kill switch + A/B gate. Each
   * mechanic ships independently so the data team can isolate impact.
   * Conversion = blast wave-completion rate (treatment vs control).
   */
  'blast.jelly': defineExperiment({
    variants: ['control', 'treatment'] as const,
    default: 'control',
    description:
      'Blast jelly clears mechanic. treatment = waves may pull `clear_jelly` objective + jelly-coated cells. control = legacy waves only.',
  }),
  'blast.cake': defineExperiment({
    variants: ['control', 'treatment'] as const,
    default: 'control',
    description:
      'Blast cake-bomb boss mechanic. treatment = waves may spawn 3x3 cake cluster + `kill_cake` objective. control = legacy waves only.',
  }),
  'blast.chocolate': defineExperiment({
    variants: ['control', 'treatment'] as const,
    default: 'control',
    description:
      'Blast chocolate spreader mechanic. treatment = waves may spawn chocolate cells that grow each turn unless touched + `stop_chocolate` objective. control = legacy waves only.',
  }),

  /**
   * Personalized word mastery. control hides /profile/words; enabled shows
   * mastered vs learning lists plus a practice CTA seeded from weakest words.
   * Also gated by NEXT_PUBLIC_WORD_MASTERY=1 and the word_mastery_v1 DB flag.
   */
  'word-mastery-v1': defineExperiment({
    variants: ['control', 'enabled'] as const,
    default: 'control',
    description:
      'Personalized word-mastery profile. control = hidden, enabled = /profile/words lists mastered vs learning words and a practice CTA seeded from weakest words.',
  }),
  'landing-variant-homepage-v1': defineExperiment({
    variants: ['control', 'variant'] as const,
    default: 'control',
    description:
      'Homepage hero CTA variant. Adds subtitle + primary CTA button + live player count to hero. Hypothesis: above-fold CTA lifts game-start CVR by reducing scroll-to-action distance.',
    forceVariantByEmail: {
      'ohadf2015@gmail.com': 'variant',
    },
  }),

  /**
   * Homepage mode-section layout redesign. The current `LandingChallengeCards`
   * renders same-shaped icon+heading+long-description cards in repeated grids
   * (the "identical card grid" anti-pattern). `cubes` swaps the mode section
   * for a compact bento of small mode "cubes" (arena = 2×2 anchor, others 1×1)
   * with generated icons + one scroll-reveal. Both variants consume the SAME
   * computed/ordered/gated mode list inside LandingChallengeCards, so the test
   * compares layout only — no mode-logic drift.
   *
   * control = current card grid. cubes = bento cube layout.
   * SHIPPED TO ALL: default flipped to `cubes` so every visitor gets the cube
   * homepage (the A/B concluded). `control` is kept in the variant list only as
   * a remote kill-switch — set the PostHog flag to `control` to roll back without
   * a deploy. No email force needed anymore: the default already serves cubes.
   */
  'landing-modes-cubes-v1': defineExperiment({
    variants: ['control', 'cubes'] as const,
    default: 'cubes',
    description:
      'Homepage mode section layout. SHIPPED: cubes (default) = compact bento of mode cubes (arena 2×2 anchor) with generated icons + scroll reveal. control = legacy LandingChallengeCards grid, retained as a PostHog kill-switch only.',
  }),

  /**
   * Daily-challenge hero treatment INSIDE the `cubes` homepage arm. banner =
   * the legacy gradient banner with the floating mascot. cube = the new bento
   * daily tile (full-bleed daily cube art, neo tile, shared idle sheen) so the
   * daily hook joins the cube design language. Only consulted when the cubes
   * layout renders; exposure fires only when both flags resolve to the new arm.
   */
  'landing-daily-cube-v1': defineExperiment({
    variants: ['banner', 'cube'] as const,
    default: 'cube',
    description:
      'Daily hero style in the cubes homepage arm. SHIPPED: cube (default) = bento daily tile with cube art, joining the cube design language. banner = legacy gradient + mascot, retained as a PostHog kill-switch only. Conversion = daily_banner CTA → daily start.',
    forceVariantByEmail: {
      'ohadf2015@gmail.com': 'cube',
      'eden320@gmail.com': 'cube',
    },
  }),

  /**
   * Post-game quick-replay CTA. After SP game completion (auto-play
   * countdown cancelled), control shows the existing NextStepPrompt
   * only. The `quick-replay` variant adds a prominent "Run it back?"
   * primary button above NextStepPrompt so players can restart the same
   * mode in one tap without returning to the home screen.
   *
   * Hypothesis: reducing friction from results → next game start will
   * lift same-session replay rate (game_started within 10min of
   * game_completed per person) by ≥15%.
   *
   * Conversion: results_cta_clicked { cta: 'quick_replay' } → game_started
   * within 10 min per person_id.
   * Ship to PostHog: flag key = 'exp-results-replay-cta-v1', 50/50 rollout.
   */
  'exp-results-replay-cta-v1': defineExperiment({
    variants: ['control', 'quick-replay'] as const,
    default: 'control',
    description:
      'Post-game quick-replay CTA on SP results page. quick-replay = adds "Run it back?" primary button above NextStepPrompt. control = no change. Conversion = game_started within 10min of game_completed.',
  }),

  /**
   * Word Wheel daily post-game signup CTA. Word Wheel completions bypass the
   * generic SP/MP signup gate entirely (useSignupPrompt reads guest game/win
   * counts the wheel never writes — see useResultsSideEffects), so a wheel-only
   * SEO visitor is never asked to sign up. This experiment adds a value-led
   * signup card to WordWheelResults for guests, framed by `selectWheelSignupOffer`
   * (streak-value / board-spot / first-completion — never loss-aversion, Families
   * policy). control = no card (status quo). streak-value = render the offer CTA.
   *
   * Conversion: wheel_signup_cta_clicked → signup_completed{source:'word_wheel'}.
   * Guardrail: wheel_results_bounced must not rise (don't tank the experience).
   * Ship to PostHog: flag key = 'wheel-signup-offer-v1', 50/50 rollout.
   */
  'wheel-signup-offer-v1': defineExperiment({
    variants: ['control', 'streak-value'] as const,
    default: 'control',
    description:
      'Word Wheel daily post-game signup CTA for guests. control = no card. streak-value = value-led signup card (streak/board-spot framing via selectWheelSignupOffer). Conversion = wheel_signup_cta_clicked → signup_completed. Guardrail = wheel_results_bounced.',
  }),

  /**
   * Word Wheel "already-played" dead-end → practice-wheel CTA. A returning daily
   * player who already solved today's wheel currently hits a terminal results
   * screen with no next game — pure bounce. The `practice-cta` variant adds a
   * primary "Play unlimited practice wheels" button (→ /daily/word-wheel?practice=1)
   * so the engaged returner gets an instant second activity in the same mechanic.
   *
   * Conversion: wheel_practice_cta_clicked → game_started (practice). Pure-additive
   * (no guardrail needed). Ship to PostHog: flag key = 'wheel-replay-cta-v1', 50/50.
   */
  'wheel-replay-cta-v1': defineExperiment({
    variants: ['control', 'practice-cta'] as const,
    default: 'control',
    description:
      'Word Wheel already-played dead-end CTA. control = no replay option. practice-cta = "Play unlimited practice wheels" button. Conversion = wheel_practice_cta_clicked → practice game_started. Anti-bounce for returning daily players.',
  }),

  /**
   * Quick Play match-seeking overlay. When ?quickPlay=true fires the
   * auto-join useEffect, control shows only the dimmed Quick Start button
   * (opacity-70, cursor-wait). Users rage-click because the minimal visual
   * feedback doesn't signal "I'm finding you a match". The `match-seeking`
   * variant replaces the lobby with a full-screen "Finding a match..."
   * overlay while isJoining=true, eliminating the ambiguity.
   *
   * Hypothesis: explicit "Finding a match..." overlay will cut rage clicks
   * on /es/multiplayer?quickPlay=true by ≥50% (24h: 23 rage clicks, score 0.768).
   *
   * Conversion: mp_quickplay_joined (successful room join).
   * Guardrail: mp_quickplay_initiated count must not fall (don't break the flow).
   * Ship to PostHog: flag key = 'exp-mp-quickplay-wait-v1', 50/50 rollout.
   */
  'exp-mp-quickplay-wait-v1': defineExperiment({
    variants: ['control', 'match-seeking'] as const,
    default: 'control',
    description:
      'Quick Play joining overlay. match-seeking = full-screen "Finding a match..." overlay while isJoining=true during ?quickPlay auto-join. control = dimmed button only. Reduces rage clicks on /multiplayer?quickPlay=true. Conversion = mp_quickplay_joined.',
  }),

  /**
   * Invite arrival clarity for returning users. When a returning user lands
   * on the homepage with ?room=XXX, the current flow renders a blank navy div
   * (line 130 PageClient.tsx) while the client-side redirect fires. On slower
   * connections the SSR HTML is visible before hydration, causing rage clicks.
   *
   * control = current blank navy overlay (status quo).
   * status-card = a "Connecting…" card with spinner so the user knows the
   *   redirect is in flight — reduces confusion rage-clicks on invite URLs.
   *
   * Conversion: invite_redirect_fired → invite_consumed (successful room join).
   * Guardrail: invite_room_dead must not rise (don't mask failures).
   * Ship to PostHog: flag key = 'exp-invite-arrival-clarity-v1', 50/50 rollout.
   */
  'exp-invite-arrival-clarity-v1': defineExperiment({
    variants: ['control', 'status-card'] as const,
    default: 'control',
    description:
      'Invite arrival for returning users. control = blank navy overlay while redirect fires. status-card = "Connecting…" card + spinner so user knows redirect is in flight. Targets rage clicks on ?room= invite URLs. Conversion = invite_redirect_fired → invite_consumed.',
  }),

  /**
   * Install-promo timing. The Android install promo currently fires 12s after page
   * load with NO requirement that the visitor has played anything, so a first-timer
   * is asked to install before any value is delivered.
   *
   * Why it matters: native players are the ENTIRE AdMob pool, and AdMob weekly
   * activeUsers fell 68 → 26 (2026-08-09 audit). Exposure is NOT the constraint —
   * promo_shown is at an all-time high (81 → 91 → 98 → 124/wk) and pill_shown
   * 224 → 337/wk — but 82% of promos are dismissed and only ~78 unique people reach
   * the Play listing per 45 days. The leak is conversion, not reach.
   *
   * after-first-game = withhold the auto-popup until `games_completed_count >= 1`.
   * Fewer, higher-intent prompts. Control is today's behaviour, byte for byte.
   *
   * Conversion: android_install_promo_install_click / android_install_promo_shown.
   * Guardrail: android_install_promo_shown must not collapse to ~0 — if the variant
   * simply stops showing the promo, that is a bug (silent no-op), not a win.
   * Ship to PostHog: flag key = 'exp-install-promo-after-first-game-v1', 50/50.
   * Wire: components/AndroidAppInstallPromo.tsx — auto-popup gate only; the
   * user-initiated pill and menu entry are untouched.
   */
  'exp-install-promo-after-first-game-v1': defineExperiment({
    variants: ['control', 'after-first-game'] as const,
    default: 'control',
    description:
      'Android install auto-popup timing. after-first-game = withhold until games_completed_count >= 1 (higher-intent prompt); control = current 12s-after-load popup. Targets the 82% promo dismissal behind the native activeUsers 68->26/wk decline. Conversion = android_install_promo_install_click / android_install_promo_shown. Guardrail = android_install_promo_shown must not collapse to ~0.',
  }),

  /**
   * Mid-game quit-confirm stats reveal. 7d funnel: game_started=320 → game_completed=135
   * (58% completion, 185 silent abandons). Back-button intercept fires via
   * useNavigationGuard.onAbandonAttempt → game_abandon_attempted event (wired 2026-06-15).
   *
   * control = current quit-confirm dialog (no stats context).
   * stats-shown = quit-confirm dialog surfaces current score + words found so the
   *   player sees concrete progress they'd lose — making the quit cost tangible.
   *
   * Hypothesis: Showing "You found 12 words (280 pts) — quit?" cuts confirmation
   * abandonment by ≥15% vs the context-free dialog.
   * Conversion: game_completed / (game_abandon_attempted - game_abandon_confirmed).
   * Guardrail: game_abandon_confirmed must not rise (don't suppress legitimate exits).
   * Ship to PostHog: flag key = 'exp-game-abandon-confirm-v1', 50/50 rollout.
   * Wire: pass useExperiment('exp-game-abandon-confirm-v1') variant to quit-confirm
   *   modal in DailyChallengeGame.tsx / useSinglePlayerCore.ts + ExitConfirmation.tsx.
   */
  /**
   * MP round GameFeedback prompt position. PostHog 24h: mp_round sentiment
   * avg 1/3 (bad) — but only 1 response in 24h, suggesting the feedback card
   * is rarely seen (buried below series standings + consolation rows). The
   * `top-prompt` variant renders the card BEFORE the podium so it's above the
   * fold on mobile, increasing response rate and giving us signal to understand
   * WHY mp_round feels bad before investing in a fix.
   *
   * control: current position (below series standings, line 360 ResultsMainContent).
   * top-prompt: GameFeedback rendered at top of results (before NearRankTeaser).
   *
   * Primary metric: game_feedback rate on mp_round (responses / mp_results_viewed).
   * Guardrail: mp_results_exit_clicked must not rise (don't tank results experience).
   * Ship to PostHog: flag key = 'exp-mp-round-feedback-top-v1', 50/50 rollout.
   */
  'exp-mp-round-feedback-top-v1': defineExperiment({
    variants: ['control', 'top-prompt'] as const,
    default: 'control',
    description:
      'MP round GameFeedback card position. top-prompt = card above podium (above the fold). control = current below-series-standings position. Lifts mp_round feedback response rate to improve signal quality before investing in sentiment fixes.',
  }),

  'exp-game-abandon-confirm-v1': defineExperiment({
    variants: ['control', 'stats-shown'] as const,
    default: 'control',
    description:
      'Quit-confirm dialog with/without score+words context. stats-shown = surfaces current score + word count so player sees concrete sunk-cost before quitting. control = current generic dialog. Targets 42% game completion drop. Conversion = game_completed after game_abandon_attempted.',
  }),

  /**
   * Word Hunt results leaderboard tap-hint. PostHog rage-click signal on
   * /he/daily/word-hunt (score 0.693). Root cause: line in results page
   * reads "Tap a player to see their path" but TabbedDailyLeaderboard has
   * NO onClick handlers — the promised interaction is dead, causing users
   * to tap repeatedly with zero feedback.
   *
   * control = keep the misleading hint text (status quo).
   * hide-hint = remove the hint text so nothing promises a non-existent interaction.
   *
   * Conversion: wordhunt_results_rage_click rate (guardrail metric — must drop).
   * Guardrail: wordhunt_leaderboard_tap must not rise (no more attempts).
   * Ship to PostHog: flag key = 'exp-wordhunt-hint-v1', 50/50 rollout.
   * Wire: WordHuntResultsContent.tsx — conditional render of the hint p tag.
   */
  'exp-wordhunt-hint-v1': defineExperiment({
    variants: ['control', 'hide-hint'] as const,
    default: 'control',
    description:
      'Word Hunt leaderboard tap-hint A/B. control = shows "Tap a player to see their path" (dead interaction → rage clicks). hide-hint = removes the hint. Targets rage-click regression on /he/daily/word-hunt (score 0.693). Conversion = wordhunt_leaderboard_tap drops.',
  }),

  /**
   * MP between-round score-gap nudge. Signal: mp_round feedback avg 1.5
   * (bad) + mp_player_dropped rate > completions in 24h (16 drops / 10
   * completions). Hypothesis: showing a concrete "you're X pts behind the
   * lead — keep pushing!" pill between rounds anchors the player to a
   * catchable goal, reducing mid-series abandonment.
   *
   * control = no gap nudge (current).
   * gap-nudge = small pill below the hero block; only shown when player
   *   is NOT the round winner AND the series isn't over yet.
   *
   * Conversion = mp_round_ready_clicked (player stays for next round).
   * Guardrail = mp_player_dropped (must not rise).
   * Ship to PostHog: flag key = 'exp-mp-score-gap-nudge-v1', 50/50 rollout.
   */
  'exp-mp-score-gap-nudge-v1': defineExperiment({
    variants: ['control', 'gap-nudge'] as const,
    default: 'control',
    description:
      'MP between-round score-gap nudge. gap-nudge = show "X pts behind lead" encouragement pill when player lost the round and the series continues. Targets mp_player_dropped rate. Conversion = mp_round_ready_clicked.',
  }),

  /**
   * First-visit MP early quitting (28d, humans): 1,374 started a game, 1,108
   * reached results 1, 847 results 2, 687 results 3; first-visit players who
   * finish 5+ games come back next day 13% vs 2-3%. Extends the results
   * screen's existing 10s auto-advance ring (useAutoAdvance) in every
   * non-classroom room:
   * control = today: ring between rounds only; one tap (or a host stop)
   *   switches it off for the whole browser session.
   * auto-continue = the ring also runs on the series-final screen (host rolls
   *   into a new series, joiners ready up); a tap cancels THIS screen only,
   *   the next results re-arm it.
   * Both arms fire growth:replay_countdown_shown / results_autoplay_cancelled.
   * Conversion = mp_session_game per first-visit player (5+ games).
   * Guardrail = leaving from results must not rise.
   * Ship to PostHog: flag key = 'exp-mp-auto-continue-v1', 50/50 rollout.
   */
  'exp-mp-auto-continue-v1': defineExperiment({
    variants: ['control', 'auto-continue'] as const,
    default: 'control',
    description:
      'MP results auto-continue. control = 10s ring between rounds only, a cancel lasts the session. auto-continue = ring also on the series-final screen (auto new series), a cancel lasts one screen. Never in classrooms. Conversion = MP games per first visit (5+).',
  }),

  /**
   * 1v1 public rooms feel empty: in 2-player rooms where the player found 0
   * words only 67% started another game, vs ~89% in rooms of 3+.
   * control = no change.
   * bot = when a public room would start with exactly 2 humans and no bot, the
   *   host's startGame carries `duoBot` and the server seats ONE easy bot
   *   (autoAddBotForDuo). Never classroom, ranked, private or tournament.
   * The HOST's arm decides for the room. Exposure counts only real 1v1 rooms.
   * Conversion = next game started after results (2-human rooms).
   * Ship to PostHog: flag key = 'exp-mp-duo-bot-v1', 50/50 rollout.
   */
  'exp-mp-duo-bot-v1': defineExperiment({
    variants: ['control', 'bot'] as const,
    default: 'control',
    description:
      'MP 1v1 third seat. control = 2 humans play alone. bot = server adds one easy bot when a public room starts with exactly 2 humans and no bot (never classroom/ranked/private). Host arm decides. Conversion = replay rate in 2-human rooms.',
  }),

  /**
   * Landing page quick-play CTA. Hypothesis: rage-clicks on /es (and other
   * locales) signal decision paralysis — the mode grid offers too many choices
   * with no clear primary action. The `quick-play` arm adds a high-contrast
   * "Play Now →" button below the hero that links directly to multiplayer,
   * giving first-time visitors a single unambiguous action.
   *
   * Conversion = game_started within 2min of landing_view.
   * Guardrail = bounce_rate (must not rise vs control).
   * Ship to PostHog: flag key = 'exp-landing-quick-play-v1', 50/50 rollout.
   */
  'exp-landing-quick-play-v1': defineExperiment({
    variants: ['control', 'quick-play'] as const,
    default: 'control',
    description:
      'Landing page quick-play CTA. quick-play = prominent "Play Now" button below hero linking to multiplayer. Targets rage-click drop on /es and other locales. Control = current mode grid only.',
  }),

  /**
   * Word Craft step-hint duration experiment. PostHog rage-click data shows
   * 5 rage clicks on /en/word-craft (top signal). The coaching pill currently
   * retires after 3 player turns — but turns 4-6 are the next friction window
   * where players have "learned to place" but still struggle with axis / blank
   * selection / word validity. The `extended-hints` arm extends the coaching
   * pill through turn 6, keeping the live pick→place→submit feedback visible
   * until the player has developed their own pattern.
   *
   * control = pill retires after 3 player turns (current behaviour).
   * extended-hints = pill retires after 6 player turns.
   *
   * Conversion = word_craft_turn_submitted rate (more turns = fewer ragers).
   * Guardrail = rage clicks on /en/word-craft (must drop or hold).
   * Ship to PostHog: flag key = 'exp-wordcraft-hint-duration-v1', 50/50.
   */
  'exp-wordcraft-hint-duration-v1': defineExperiment({
    variants: ['control', 'extended-hints'] as const,
    default: 'control',
    description:
      'Word Craft step-hint duration. control = coaching pill retires after 3 turns, extended-hints = retires after 6 turns. Targets /en/word-craft rage-click rage signal (top PostHog priority). Conversion = word_craft_turn_submitted.',
  }),

  /**
   * Education landing hero demo (EducationLandingDemo) auto-plays one word
   * on load, disabling the letter tiles until the trace finishes. PostHog
   * rage-clicks on /es/education/esl-word-games landed on tile letters
   * ("O", "L") — eager visitors tap the board while it's still disabled.
   * control = tile clicks ignored while watching (legacy). interrupt =
   * a tile click during the auto-trace immediately hands control to the
   * visitor (stops the demo, starts their own path at that tile).
   * Conversion = education_demo_tile_clicked rate after the demo loads.
   * Guardrail = rage clicks on the esl-word-games page must drop or hold.
   * Ship to PostHog: flag key = 'exp-edu-demo-interrupt-v1', 50/50.
   */
  'exp-edu-demo-interrupt-v1': defineExperiment({
    variants: ['control', 'interrupt'] as const,
    default: 'control',
    description:
      'Education landing demo tile-lock. control = tiles ignore clicks during auto-trace, interrupt = a click during auto-trace hands the board over immediately. Targets esl-word-games rage-click on demo letters.',
  }),

  /**
   * Classroom join-name submit button shows a spinner + "Joining…" while the
   * join request is in flight, instead of staying static until the game
   * screen swaps in. control = static button (current). loading-feedback =
   * spinner + submitting label while `disabled`.
   * Ship to PostHog: flag key = 'exp-edu-join-loading-feedback-v1', 50/50.
   */
  'exp-edu-join-loading-feedback-v1': defineExperiment({
    variants: ['control', 'loading-feedback'] as const,
    default: 'control',
    description:
      'Classroom join-name submit button loading feedback. loading-feedback = spinner + "Joining…" label while the submit is in flight. control = static button.',
  }),

  /**
   * Classic/survival word-count goal badge. Classic mode 7d completion = 16%
   * (73 started, 12 completed) — worst of all modes. Hypothesis: players
   * abandon because there is no concrete progress anchor (only a timer). The
   * `word-goal` arm overlays a "X / 10" progress badge in the bottom-right
   * corner during classic/survival games, giving a tangible milestone to hit.
   * Midway (≥5 words) the badge shifts to a warm colour to signal momentum.
   *
   * Conversion = game_completed for classic/survival modes.
   * Guardrail = game_abandoned must not rise.
   * PostHog flag key = 'exp-singleplayer-word-goal-v1', 50/50 rollout.
   */
  'exp-singleplayer-word-goal-v1': defineExperiment({
    variants: ['control', 'word-goal'] as const,
    default: 'control',
    description:
      'Classic/survival SP word-count goal badge. word-goal = shows "X / 10 words" progress badge bottom-right. Targets 16% classic completion by anchoring players to a concrete word-count goal. Conversion = game_completed (classic/survival). Guardrail = game_abandoned.',
  }),

  /**
   * Connections hint fallback after 3 wrong attempts. PostHog rage-click data
   * (2026-07-08) shows connections/play is the #1 rage-click surface. Current
   * UX: hint button only visible when an ad is available (`canShowAd`). Users
   * without ad eligibility have zero help affordance → frustration → abandon.
   *
   * control = current behavior (hint gated behind ad eligibility).
   * after-3-wrong = after 3+ wrong attempts, hint button surfaces regardless
   *   of ad eligibility; clicking it calls onRevealHint() directly (free hint),
   *   bypassing the ad offer. Hypothesis: reduces rage-clicks and lifts
   *   connections game_completed by reducing stuck-with-no-help abandons.
   *
   * Conversion: game_completed (connections). Guardrail: connections_hint_used
   *   must rise (confirms treatment is actually engaging the hint, not just
   *   clicking through to next puzzle without it).
   * PostHog flag key = 'exp-connections-hint-gate-v1', 50/50 rollout.
   */
  'exp-connections-hint-gate-v1': defineExperiment({
    variants: ['control', 'after-3-wrong'] as const,
    default: 'control',
    description:
      'Connections hint fallback after 3 wrong attempts. after-3-wrong = hint button surfaces after 3+ wrong attempts even without ad eligibility (free hint). Targets rage-click #1 surface connections/play. Conversion = game_completed (connections). Guardrail = connections_hint_used must rise.',
  }),

  /**
   * MP between-round progress header. Baseline: mp_round sentiment avg 1.5/3
   * (game_feedback, 2026-07-10). Hypothesis: players feel disoriented because
   * round progress context (SeriesStandingsBanner) sits mid-page — below the
   * fold on mobile. Surfacing a compact "Game X of Y" pill at the TOP of mp
   * results before the hero section helps players orient → improves sentiment.
   *
   * Wire: ResultsMainContent — pill shown when variant='progress-header' +
   *   isMultiplayer + seriesRoundNumber != null + not the final round.
   * Primary metric: game_feedback avg rating on mp_round (surface='mp_round').
   * Guardrail: mp_results_exit_clicked must not rise.
   */
  'exp-mp-round-progress-header-v1': defineExperiment({
    variants: ['control', 'progress-header'] as const,
    default: 'control',
    description:
      'MP between-round progress header. progress-header = compact series-progress pill at top of mp results (above hero). Targets mp_round sentiment (baseline 1.5/3 avg). Conversion = game_feedback avg rating on mp_round. Guardrail = mp_results_exit_clicked stable.',
  }),

  /**
   * Homepage mode-card click feedback. Baseline: 27 rage clicks on lexiclash.live
   * homepage in 7d (2026-07-14 PostHog), 20/27 with null el_text (icon/card clicks
   * getting no visual response). Hypothesis: adding immediate press feedback
   * (scale + brightness pulse on click) makes cards feel responsive → reduces
   * rage-clicks and improves homepage→game_started conversion.
   *
   * Wire: LandingModesSection / mode-card component — apply `animate-neo-press`
   *   + `active:scale-95 transition-transform` on click when variant='click-feedback'.
   * Primary metric: homepage rage-click count (PostHog $rageclick on /en, /).
   * Guardrail: game_started count must not fall.
   */
  'exp-homepage-click-feedback-v1': defineExperiment({
    variants: ['control', 'click-feedback'] as const,
    default: 'control',
    description:
      'Homepage mode-card click feedback. click-feedback = immediate press animation (scale+brightness) on card click. Targets homepage rage-clicks (27 in 7d, 20 null-el_text). Conversion = rageclick rate falls on /en + /. Guardrail = game_started stable.',
  }),

  /* CONCLUDED 2026-07-26 — `exp-mp-lobby-connect-feedback-v1` REVERTED.
     eager-feedback arm (setIsJoining+toast during 5s socket wait) caused
     rage clicks to increase 6→22 over 7d. Disabling the join button while
     connecting made users rage-tap other UI elements. Control (silent wait,
     button stays enabled) was measurably better. */

  /**
   * MP results "I'm Ready" micro-delight. Hypothesis: after clicking ready the
   * player stares at a disabled button waiting for the host — low-engagement dead
   * time. A brief emoji burst (🎯 shown for 1s before settling to the ✓ state)
   * acknowledges the tap with positive feedback and reduces perceived wait.
   * Conversion = mp_round_ready_clicked → game_feedback avg rating on mp_round.
   * Guardrail = mp_results_exit_clicked must not rise.
   * Wire: ResultsActionButtons.tsx — onClick handler for "I'M READY" button.
   */
  'exp-mp-round-reaction-v1': defineExperiment({
    variants: ['control', 'emoji-burst'] as const,
    default: 'control',
    description:
      'MP results ready-button micro-delight. emoji-burst = show 🎯 emoji for 1s after clicking ready (before settling to ✓ disabled state). control = immediate checkmark. Targets mp_round sentiment (avg 1.5/3). Conversion = game_feedback avg on mp_round improves.',
  }),

  /**
   * Show rival's highest-scoring word in the 2-player round results stat strip.
   * Hypothesis: knowing the word the opponent scored most on ("Rival's best: QUARTZ")
   * makes the score gap feel earned and gives players a concrete takeaway, improving
   * mp_round sentiment from its current 1.43/3 avg.
   * Conversion: game_feedback avg rating on mp_round (surface='mp_round') rises.
   * Guardrail: mp_results_exit_clicked must not rise (players shouldn't bail faster).
   * PostHog flag key = 'exp-mp-results-rival-best-word-v1', 50/50 rollout.
   * Wire: ResultsMainContent.tsx — highlightStats, 2-player only (showRivals=true).
   */
  'exp-mp-results-rival-best-word-v1': defineExperiment({
    variants: ['control', 'show-rival-word'] as const,
    default: 'control',
    description:
      'MP 2p results: show-rival-word = add rival\'s highest-scoring word as a stat chip ("Rival\'s best: WORD"). control = no change. Targets mp_round avg 1.43/3. Only shown when allPlayerWords data is present for the opponent.',
  }),

  /**
   * Word Hunt clue-box shake on invalid word submission.
   * Signal: 6 rage-click users on /he/daily/word-hunt (24h) — null-element
   * pattern (8/9 clicks with no el_text/el) = players expecting Wordle-style
   * tile-tap input; submission rejected silently (pill too subtle, canvas
   * effect off-screen), so they mash the grid area in frustration.
   * Hypothesis: a shake animation on the clue tile row makes rejection
   * explicit + visceral (same UX as Wordle/NYT Connections), reducing rage
   * clicks by confirming "we got your guess, it was wrong."
   *
   * control = current (feedback pill + canvas particle only).
   * clue-shake = animate-neo-shake on clue box container on invalid-word /
   *   not-in-dictionary / not-on-board feedback.
   *
   * PostHog flag key = 'exp-wordhunt-clue-shake-v1', 50/50 rollout.
   * Wire: DailyWordHuntSurvival.tsx — shakingClues state + shake class on shrink-0 wrapper.
   * Metric: $rageclick on word-hunt daily URLs (target: down from 6 to <2 in 7d).
   */
  'exp-wordhunt-clue-shake-v1': defineExperiment({
    variants: ['control', 'clue-shake'] as const,
    default: 'control',
    description:
      'Word Hunt invalid-word rejection feedback. clue-shake = animate-neo-shake on clue box row when word rejected (not-in-dictionary/invalid-word/not-on-board). control = current pill+canvas only. Targets /he/daily/word-hunt rage clicks (6 users 24h, null-element pattern = Wordle-tap expectation mismatch). Metric: $rageclick on word-hunt URLs.',
  }),

  /**
   * MP round issue-probe follow-up. mp_round sentiment = 1/3 (avg) as of 2026-07-23;
   * bug report: special tiles not working with bots (he locale). Without a "why did
   * you rate this?" signal, the 1/3 score is unactionable — could be gameplay
   * difficulty, bugs, or confusion.
   *
   * control = current behavior: rating → close immediately.
   * issue-probe = after bad/ok rating on mp_round surface, show a 2-chip follow-up
   *   ("Bots too strong" | "Technical issue") before closing. Selection fires
   *   mp_round_issue_selected. Allows triage of bug vs gameplay signal without
   *   a full UX overhaul.
   *
   * Primary metric: mp_round_issue_selected(issue=technical) count > 0 (validates bug)
   * Guardrail: growth:game_feedback response rate must not fall >10%.
   * PostHog flag key = 'exp-mp-round-issue-probe-v1', 50/50 rollout.
   */
  'exp-mp-round-issue-probe-v1': defineExperiment({
    variants: ['control', 'issue-probe'] as const,
    default: 'control',
    description:
      'MP round sentiment follow-up probe. issue-probe = after bad/ok rating on mp_round, show 2 triage chips (bots-too-strong / technical-issue) before dismissing. Fires mp_round_issue_selected. Targets unactionable 1/3 avg mp_round score (2026-07-23). Primary metric: mp_round_issue_selected count. Guardrail: game_feedback response rate stable.',
  }),

  /**
   * mp_round sentiment is still 2/3 avg as of 2026-09-10 (feedback digest) despite
   * 3 stacked experiments on this surface (ready-button micro-delight, rival's-best-word,
   * issue-probe) — none targets the 'great' (top) rating specifically. Hypothesis:
   * closing the loop with positive reinforcement on a GOOD rating (not just fixing bad
   * ones) lifts repeat feedback-card response rate and correlates with session
   * continuation, since players currently get a flat instant-close on 'great'.
   *
   * control = current: 'great' rating closes card immediately (no reaction).
   * confetti = 'great' rating shows a brief (600ms) heart-burst animation before closing.
   * Primary metric: growth:game_feedback response rate on mp_round (2nd+ prompt shown).
   * Guardrail: mp_results_exit_clicked must not rise.
   * PostHog flag key = 'exp-mp-round-great-delight-v1', 50/50 rollout.
   */
  'exp-mp-round-great-delight-v1': defineExperiment({
    variants: ['control', 'confetti'] as const,
    default: 'control',
    description:
      "MP round 'great' rating positive-reinforcement. confetti = brief heart-burst animation (600ms) before closing on a 'great' mp_round rating. control = instant close (current). Targets flat mp_round sentiment (avg 2/3, 2026-09-10) — none of the 3 existing mp_round experiments target the positive tail. Fires mp_round_great_delight_shown. Primary metric: game_feedback repeat response rate on mp_round.",
  }),

  /**
   * Addresses rage-click signal on /es/multiplayer (7 users, score 0.875, 2026-07-28).
   * Root cause: gap between Quick Play button click and isJoining propagating from
   * parent (async socket confirm) — button stays enabled, users re-click.
   *
   * control = current: button disables only when parent isJoining flips true.
   * eager-disable = local pending state set immediately on click → button disables
   *   synchronously, shows spinner. Fires mp_quickplay_eager_shown on exposure.
   *
   * Primary metric: rage_click count on /[locale]/multiplayer falls.
   * Proxy: mp_quickplay_initiated fires once per lobby visit (no re-clicks).
   * PostHog flag key = 'exp-mp-quickplay-eager-disable-v1', 50/50 rollout.
   */
  'exp-mp-quickplay-eager-disable-v1': defineExperiment({
    variants: ['control', 'eager-disable'] as const,
    default: 'control',
    description:
      'MP lobby Quick Play button eager-disable. eager-disable = button disables and shows spinner immediately on click (local state), before async isJoining propagates from parent. Reduces rage clicks from the click→response gap. Primary metric: rage click rate on /multiplayer. 2026-07-28.',
  }),

  /**
   * Targets the homepage → game-start funnel gap (2026-08-27 nightly: only
   * ~23-35% of visitors who view a page start a game). Word Craft makes every
   * returning player re-confirm opponent/difficulty/twist on every single
   * visit even though their last choice is already persisted in
   * localStorage (`loadSetupPrefs`) — one extra tap-through per session.
   *
   * control = current: setup screen always shown first.
   * quick-resume = for a RETURNING player only (has a stored choice, no
   *   duel/deep-link) skip straight to play with the saved choice. New
   *   players (no stored prefs) are unaffected in both arms — the setup
   *   screen still introduces the mode on their first visit.
   *
   * Primary metric: wordcraft_setup_start + wordcraft_quick_resume_start
   *   (combined "reached play") ÷ wordcraft_setup_shown.
   * Guardrail: word_craft_abandoned rate must not rise (removing the
   *   confirm step should not make players start with an unwanted mode).
   * PostHog flag key = 'exp-wordcraft-quick-resume-v1', 50/50 rollout.
   */
  'exp-wordcraft-quick-resume-v1': defineExperiment({
    variants: ['control', 'quick-resume'] as const,
    default: 'control',
    description:
      'Word Craft returning-player quick resume. quick-resume = players with a saved setup choice skip the setup screen and start play immediately with that choice; new players (no stored prefs) see the setup screen either way. Targets the homepage→game-start funnel drop by removing a re-confirmation tap for returning players. 2026-08-27.',
  }),

  /**
   * Teacher gate redirect clarity. PostHog rage-click signal on /en/teacher
   * (2026-08-31, score 0.51). TeacherGate renders `null` while `!hasAccess`
   * and a `router.replace` to /education/access is in flight (useEffect,
   * not synchronous) — a blank navy page for one render tick reads as "the
   * dashboard failed to load", same class of bug already fixed for invite
   * arrival (exp-invite-arrival-clarity-v1).
   *
   * control = current: renders null during the redirect hop.
   * redirect-status = shows the same PageLoader used for the isLoading
   *   state (with a "redirecting" copy) instead of null.
   *
   * Conversion: rage-click rate on /teacher falls.
   * Guardrail: education_access_redirect_landed must not fall (redirect
   *   must still complete, this only changes what's shown while it does).
   * PostHog flag key = 'exp-teacher-gate-redirect-clarity-v1', 50/50 rollout.
   */
  'exp-teacher-gate-redirect-clarity-v1': defineExperiment({
    variants: ['control', 'redirect-status'] as const,
    default: 'control',
    description:
      'TeacherGate no-access redirect state. control = renders null while router.replace to /education/access is in flight. redirect-status = shows PageLoader instead of a blank screen. Targets /en/teacher rage-click signal (score 0.51, 2026-08-31). Conversion = rage-click rate on /teacher falls. Guardrail = education_access_redirect_landed stable.',
  }),

  /**
   * Guest /profile view: the 3 locked stat tiles (score/wins/achievements)
   * render with a Lock icon but no onClick — a guest tapping them (arriving
   * via header, matching the /es/profile?from=header rage-click signal,
   * 2026-11-07) gets zero feedback. tappable makes the tiles act as a
   * sign-in CTA instead of a dead tap.
   * Conversion = signup_prompt_shown rate from this surface; rage-click
   * rate on /profile falls.
   */
  'exp-profile-locked-tile-tap-v1': defineExperiment({
    variants: ['control', 'tappable'] as const,
    default: 'control',
    description:
      'Guest /profile locked stat tiles. control = static, no onClick (dead tap). tappable = tiles open the sign-in modal on tap. Targets /es/profile?from=header rage-click signal (score 0.358, 2026-11-07). Conversion = rage-click rate on /profile falls; guardrail = signup_prompt_shown from profile_locked_tile.',
  }),

  /**
   * Word Tower tray tiles while a built word hangs on the hook (`placing`):
   * tapping a tile gives zero feedback, so players hammer the tray thinking
   * it froze (/he/word-tower/daily rage-click signal, reach 7, 2026-11-12 —
   * rageclick el_text was individual tray letters). nudge makes the DROP
   * button shake on a blocked tap, pointing the player at the real action.
   * Conversion = rage-click rate on /word-tower/daily falls.
   */
  'exp-wordtower-placing-nudge-v1': defineExperiment({
    variants: ['control', 'nudge'] as const,
    default: 'control',
    description:
      'Word Tower LetterRow blocked-tile-tap feedback while a word is on the hook. control = silent (no change). nudge = DROP button shakes once per blocked tap. Targets /he/word-tower/daily rage-click signal (reach 7, 2026-11-12). Conversion = rage-click rate on /word-tower/daily falls.',
  }),

  /**
   * Avatar editor randomize-dice feedback. Homepage's #1 rage-click signal
   * (reach 14, 2026-11-22) is entirely the "Randomize" dice button in the
   * Avatar Builder modal — `onRandomize` swaps parts instantly with no visual
   * confirmation (the existing equip-burst only fires on a tier change, which
   * most random rolls don't trigger), so repeated taps look identical whether
   * the click registered or not. control = silent swap (current). feedback =
   * dice icon pops on every click, independent of tier. Conversion =
   * rage-click rate on editor-randomize falls; guardrail = avatar_saved rate
   * from sessions that opened the editor stays stable.
   */
  'exp-avatar-randomize-feedback-v1': defineExperiment({
    variants: ['control', 'feedback'] as const,
    default: 'control',
    description:
      'Avatar Builder randomize dice tap. control = instant silent swap. feedback = dice icon pops on every click regardless of tier change. Targets homepage editor-randomize rage-click signal (reach 14, 2026-11-22). Conversion = rage-click rate on that element falls.',
  }),

  /**
   * Classroom lobby word-study flashcard deck (LobbyWordStudy). PostHog
   * rageclicks top the /education/live priority list: "Next" (16),
   * untagged (11), "Back" (7) on this exact room in the last 7 days.
   * The card swaps instantly on tap with no transition, so a student can't
   * tell a tap registered and keeps tapping. control = instant swap
   * (current). card-pulse = the card border flashes lime for one beat on
   * every Next/Back tap, keyed to the card index so it re-fires every time.
   * Conversion = rage-click rate on study-next/study-back falls; guardrail
   * = study-done rate (lobby completion) holds.
   */
  'exp-edu-study-card-feedback-v1': defineExperiment({
    variants: ['control', 'card-pulse'] as const,
    default: 'control',
    description:
      'Classroom word-study flashcard nav feedback. control = instant card swap. card-pulse = lime border flash on every Next/Back tap. Targets /education/live rageclicks on study-next/study-back (reach 35, 2026-11-27).',
  }),

  /**
   * Holiday arcade (Hanukkah + Christmas mini games) round start. Played on a
   * phone 2026-12-04: the 60s clock runs from the Play tap, so the first latke
   * burns while the player is still reading the "how to play" pill.
   * control = clock starts at once (current).
   * hold = the game stays still, hint up, until the player's first tap/press;
   *   in pass-and-play every turn waits for its own player.
   * Conversion = growth:holiday_arcade_round_ended with stat > 0 per round.
   * Guardrail = rounds per player (must not fall).
   * Ship to PostHog: flag key = 'exp-arcade-first-move-v1', 50/50 rollout.
   */
  'exp-arcade-first-move-v1': defineExperiment({
    variants: ['control', 'hold'] as const,
    default: 'control',
    description:
      'Holiday arcade round start. control = clock runs from Play. hold = game waits for the first tap/press before the clock moves. Conversion = rounds that end with a non-zero count (latkes served, doughnuts caught…).',
  }),

  /**
   * Holiday arcade solo results. The results screen is a bare number with
   * nothing to aim for next round.
   * control = today's results (score, best, play again).
   * stars = 3 stars per game graded on the count the game celebrates (third
   *   star = the game's own win line), "next star: 4/6 latkes served" on the
   *   results, and the solo best shown as a pill while playing.
   * Conversion = players with a 2nd solo round of the same game in a visit
   *   (growth:holiday_arcade_round_ended round_in_visit >= 2).
   * Ship to PostHog: flag key = 'exp-arcade-star-goals-v1', 50/50 rollout.
   */
  'exp-arcade-star-goals-v1': defineExperiment({
    variants: ['control', 'stars'] as const,
    default: 'control',
    description:
      'Holiday arcade solo goals. control = score + best only. stars = 3 stars per game, next-star goal on results, best-score pill while playing. Conversion = second round of the same game in a visit.',
  }),
} as const;

export type ExperimentKey = keyof typeof EXPERIMENTS;
export type ExperimentVariant<K extends ExperimentKey> =
  (typeof EXPERIMENTS)[K]['variants'][number];

export function experimentDefault<K extends ExperimentKey>(
  key: K,
): ExperimentVariant<K> {
  return EXPERIMENTS[key].default as ExperimentVariant<K>;
}

export function experimentVariants<K extends ExperimentKey>(
  key: K,
): readonly ExperimentVariant<K>[] {
  return EXPERIMENTS[key].variants as readonly ExperimentVariant<K>[];
}

/**
 * Per-email forced override (case-insensitive). Returns the override
 * variant when the identified email is allowlisted in the registry,
 * else `null` so the caller falls back to the live PostHog variant.
 */
export function experimentEmailOverride<K extends ExperimentKey>(
  key: K,
  email: string | null | undefined,
): ExperimentVariant<K> | null {
  if (!email) return null;
  const map = EXPERIMENTS[key].forceVariantByEmail;
  if (!map) return null;
  const lower = email.toLowerCase();
  for (const [allowedEmail, variant] of Object.entries(map)) {
    if (allowedEmail.toLowerCase() === lower) {
      return variant as ExperimentVariant<K>;
    }
  }
  return null;
}

export function isValidVariant<K extends ExperimentKey>(
  key: K,
  variant: unknown,
): variant is ExperimentVariant<K> {
  if (typeof variant !== 'string') return false;
  return (EXPERIMENTS[key].variants as readonly string[]).includes(variant);
}
