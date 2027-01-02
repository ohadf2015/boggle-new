export type PlayGrowthEvent =
  // Cross-promo CTA tracking (e.g. Word Hunt → Word Wheel, Daily → Multiplayer)
  | 'cross_promo_click'
  | 'shopli_link_click'
  // Live Classic round while the 3D board is compared ({ gameCode, group, arm: 3d|flat, shown, why, slow }), once per round per player.
  | 'classic_board_round'
  // Daily Word Wheel round while the 3D wheel is compared ({ puzzleDate, arm, shown, why, slow }), once per round.
  | 'word_wheel_board_round'
  // Word Bridge first-run lesson (components/connections/tutorial): seen / solved { misses }.
  | 'connections_tutorial_viewed'
  | 'connections_tutorial_completed'
  | 'day_prize_shown'
  | 'day_prize_opened'
  // Daily streak rewards (components/streak): { days, coins, source } / { result }.
  | 'streak_milestone_shown'
  | 'streak_milestone_claimed'
  | 'streak_freeze_sheet_opened'
  | 'streak_freeze_bought'
  | 'streak_freeze_saved'
  | 'calendar_opened'
  | 'calendar_reward_claimed'
  | 'comeback_bonus_shown'
  | 'comeback_bonus_claimed'
  | 'reaction_sent'
  | 'streak_day_moment_shown'
  // Avatar part out of a reward chest (components/avatar/chest).
  | 'avatar_chest_part_shown'
  | 'chest_cosmetic_shown'
  | 'chest_cosmetic_equipped'
  | 'level_up'
  | 'title_picked'
  | 'avatar_chest_part_reveal_open'
  // Cross-promo CTA exposure — fires once when a cross-promo card is rendered, so
  // PostHog can compute click-through rate (clicks / impressions). Props mirror
  // cross_promo_click: { target, source, placement?, language? }.
  | 'cross_promo_impression'
  // Results-page CTA tracking — experiment conversion funnel (exp-results-replay-cta-v1)
  // Properties: { cta: 'quick_replay' | 'back_to_lobby' | 'next_step', mode?: string }
  | 'results_cta_clicked'
  // Solo results: the "so close to your best / the bot above" line above Again
  // ({ kind: best|rival|newBest, gap, mode }) once per screen, and the Again tap
  // ({ mode, near_miss: kind|none }) to compare replay rate with and without it.
  | 'sp_near_miss_shown'
  | 'sp_again_tapped'
  // Results screens (multiplayer, solo, Quick Play): the one "best word you
  // missed" line ({ word_length, points, mode }) and the single reward line
  // ({ coins, xp, mode }). Each fires once per results screen.
  | 'best_missed_word_shown'
  | 'results_reward_line_shown'
  // Daily Word Wheel: the day's golden word was found ({ date, language, source: in_game | results }), once per day.
  | 'golden_word_found'
  // Word Wheel daily post-game signup funnel (experiment wheel-signup-offer-v1).
  // The wheel bypasses the generic guest-stats signup gate, so these are its own
  // conversion events. Properties: { experiment, variant, offerType, streakDays, score }.
  | 'wheel_signup_cta_viewed'
  | 'wheel_signup_cta_clicked'
  // Word Wheel already-played dead-end → practice CTA (experiment wheel-replay-cta-v1).
  // Anti-bounce second-activity hook. Properties: { experiment, variant }.
  | 'wheel_practice_cta_clicked'
  // CrazyGames portal short-flow funnel
  | 'cg_welcome_view'
  | 'cg_welcome_play'
  | 'cg_welcome_dismissed'
  | 'cg_tutorial_view'
  | 'cg_tutorial_complete'
  | 'cg_tutorial_skip'
  | 'cg_lobby_arrival'
  | 'cg_lobby_hero_view'
  | 'cg_lobby_hero_play'
  | 'cg_lobby_hero_browse'
  // CG SDK auth outcome — fired by CrazyGamesProvider.showAuthPrompt for every
  // invocation. Closes the 0-signups blind spot for CG cohort: pre-fix the
  // result was discarded, so PostHog couldn't tell dismiss from never-prompted.
  // Properties: { result: 'success' | 'dismiss' | 'already_signed_in' | 'error', errorCode? }.
  | 'cg_auth_prompt_outcome'
  // In-game sentiment — a single `game_feedback` event fired by useGameFeedback
  // when a player taps the "how was that?" card on an end-of-game surface
  // (MP round, single-player, daily, daily word-hunt, class round). Properties: { surface:
  // 'mp_round'|'singleplayer'|'daily'|'word_hunt'|'class_round'|'quick_play'|'teacher_session', rating: 'bad'|'ok'|'great', ratingValue:
  // 1|2|3, gameMode?, language?, classroom_id?, game_code? }. NOT a funnel step — kept off
  // CANONICAL_DUAL_EMIT. Consumed by the nightly improvement loop's feedback
  // digest, so all surfaces stay one query.
  | 'game_feedback'
  // First game in a mode: "was it clear how to play?" (hooks/useGameFeedback).
  | 'mode_clarity_feedback'
  // Optional note after a feedback answer; carries length only, never the text.
  | 'feedback_note_submitted'
  // Quick Play funnel instrumentation. Fired by MultiplayerFlow.handleQuickPlay
  // to close the rage-click blind spot on /multiplayer?quickPlay=true (24h: 23
  // rage clicks). Three stages so PostHog funnels can pinpoint drop-off:
  //   mp_quickplay_initiated — user tapped Quick Start or ?quickPlay auto-fired.
  //     Props: { trigger: 'url_param' | 'button', hadMatchRoom: boolean }.
  //   mp_quickplay_socket_wait — socket not yet connected at initiation moment.
  //     Props: { trigger: 'url_param' | 'button' }. High rate = socket latency issue.
  //   mp_quickplay_joined — lobby join confirmed (onJoined callback fired).
  //     Props: { asHost: boolean, language: string }.
  | 'mp_quickplay_initiated'
  // MP entry (redesign 2026-12): which door a player takes from /multiplayer.
  //   Props: { choice: 'play_now' | 'friends' | 'code' | 'create' | 'browse' }.
  //   play_now precedes mp_quickplay_initiated; friends is the one-tap private room.
  | 'mp_entry_choice'
  | 'mp_quickplay_eager_shown'
  | 'mp_quickplay_socket_wait'
  | 'mp_quickplay_seeking'
  // Player backed out of the Quick Play wait to browse the lobby instead. Pairs
  // with 'mp_quickplay_seeking' to show how often the wait is worth abandoning.
  | 'mp_quickplay_seeking_dismissed'
  | 'mp_quickplay_joined'
  // mp_quickplay_rapid_click — Quick Play tapped again while a join was
  // already in flight (control-arm rage-click signature on /multiplayer).
  | 'mp_quickplay_rapid_click'
  // Word Hunt results page instrumentation — surfaces rage-click source.
  // wordhunt_results_loaded: fires on mount, tagged with solved + hint_variant
  //   (exp-wordhunt-hint-v1) so PostHog can split rage clicks by variant.
  // wordhunt_leaderboard_tap: fires when user taps the leaderboard area;
  //   high rate = evidence the dead tap-hint is confusing players.
  | 'wordhunt_results_loaded'
  // Daily guest name: prompt_shown once per first finish ({ is_default, rank }),
  // saved on a real rename ({ source: prompt|nudge|edit, was_default }),
  // kept when the keep_name arm skips ({ is_default }).
  | 'daily_guest_name_prompt_shown'
  | 'daily_guest_name_saved'
  | 'daily_guest_name_kept'
  // exp-guest-name-closable-v1: closable arm tapped "Not now" ({ is_default, arm }).
  // prompt_shown and saved also carry { arm }.
  | 'daily_guest_name_prompt_closed'
  | 'wordhunt_leaderboard_tap'
  // Multiplayer results page funnel — fills mp_round blind spots.
  //   results_viewed: also fired on ResultsMainContent mount (canonical mode funnel;
  //     props { mode, score }) so classic/survival/wheel-rush join word-wheel/blast.
  //   mp_results_viewed: fires on MpResultsStage mount (every MP results
  //     viewer, not just those who open DETAILS — moved 2026-10-12, was
  //     cratered to 0/wk inside the opt-in ResultsMainContent/Details sheet).
  //     Props: { gameMode, language }. Baseline reach for round-result funnel.
  //   mp_round_ready_clicked: fires when player marks ready for next round.
  //     Props: { language }. Measures round-transition engagement.
  //   mp_results_exit_clicked: fires when player exits from between-round results.
  //     Props: { language, gameMode }. Measures voluntary mid-series exits.
  | 'mp_results_viewed'
  | 'mp_round_ready_clicked'
  | 'mp_results_exit_clicked'
  // Brag-card share funnel (screenshot-first MP results card). NOTE: the web has
  // no screenshot API, so we can't fire on the actual screenshot — these are the
  // measurable proxies bracketing the intent.
  //   mp_brag_card_viewed: impression of the shareable artifact. Props: { gameMode,
  //     outcome, language }. Denominator for "how many saw it". Since the card was
  //     demoted to a collapsed strip this fires on the STRIP's mount — deliberately
  //     unchanged, so the historical impression denominator stays comparable (the
  //     strip renders under exactly the same `bragData != null` condition the card
  //     did, so it is the same population, just a smaller surface).
  //   mp_brag_card_expanded: player opened the strip to see the card. Props:
  //     { gameMode, outcome, language }. The new intent step between impression and
  //     copy/share; expect viewed → expanded → copy_link to be the funnel now.
  //   mp_brag_card_copy_link: player tapped the explicit Copy-link affordance on the
  //     card. Props: { gameMode, outcome, language }. The one directly-measurable
  //     share action; best signal that an impression converted to share intent.
  //   mp_brag_card_native_share: player COMPLETED the Web Share sheet on the card
  //     (fires on success only, not cancel). Props: { gameMode, outcome, language,
  //     hasRoomLink }.
  | 'mp_brag_card_viewed'
  | 'mp_brag_card_expanded'
  | 'mp_brag_card_copy_link'
  | 'mp_brag_card_native_share'
  //   mp_results_challenge_cta: player tapped the explicit "Challenge a friend" CTA
  //     on the MP results brag card (opens UnifiedShareModal in challenge mode).
  //     Props: { surface: 'mp_results' }.
  | 'mp_results_challenge_cta'
  // Hero word showdown on MP results (unique chips elevated from Details).
  //   word_showdown_shown: panel mounted. Props: { uniqueCount, hasBestMissed, mode, playerCount }.
  | 'word_showdown_shown'
  // Explicit Challenge CTA on MpFinalFooter (opens dialog or share — never auto-sends).
  //   results_challenge_cta_tapped: Props: { hasRival, isFriend }.
  | 'results_challenge_cta_tapped'
  // exp-mp-round-progress-header-v1 instrumentation.
  //   mp_round_gap_nudge_seen: gap-nudge pill rendered in mp results.
  //     Props: { gap: number, language }. Measures nudge exposure rate.
  //   mp_round_progress_header_shown: progress-header pill rendered.
  //     Props: { roundNumber: number, totalRounds: number }. Experiment impression.
  | 'mp_round_gap_nudge_seen'
  | 'mp_round_progress_header_shown'
  // Homepage mode-cube rapid re-click (rage-click signal).
  //   Fires when the same cube is clicked twice within 1.5s.
  //   Props: { mode: string, locale: string }.
  //   Funnel: mode_card_rapid_reclick → (no game_started) = rage-click confirmed.
  | 'mode_card_rapid_reclick'
  // ES/daily multiplayer join-attempt funnel gap.
  //   Fires on every join/start button tap in the MP lobby.
  //   Props: { locale: string, socketReady: boolean, action: 'create' | 'join' }.
  //   High socketReady=false rate = socket latency root cause for rage-clicks.
  | 'mp_lobby_join_attempted'
  // Terminal outcome of a join/create attempt — the SUCCESS half that
  // mp_lobby_join_attempted never had. That event fires only on the
  // socket-not-ready branch, so it counts failures and cannot express a rate;
  // this one fires on every terminal path so the join funnel is measurable.
  //   Props: { outcome: 'joined' | 'not_connected', wait_ms: number,
  //            isHostMode: boolean, quickPlay: boolean }.
  | 'mp_join_outcome'
  // MP lobby join stalled past the 10s safety timeout (server never replied to
  // createGame/join). Root-cause signal for the pageview→game_started funnel
  // drop and the confirmed-but-unfixed connecting→lobby CLS/rage-click issue.
  //   Props: { isHostMode: boolean }.
  | 'mp_lobby_join_timeout'
  // MP lobby join resolved (joined / joinedAsSpectator / error / rateLimited)
  // before the safety timeout. Pairs with mp_lobby_join_timeout to give a
  // success-rate denominator for the join funnel.
  //   Props: { result: 'joined' | 'joinedAsSpectator' | 'error' | 'rateLimited' }.
  | 'mp_lobby_join_resolved'
  // A cold arcade join found its room gone (GAME_NOT_FOUND / GAME_CLOSED, mostly
  // old room links) and was offered one-tap Quick Play instead of a dead end.
  // Never for a classroom student (lib/multiplayer/roomEndedRecovery).
  //   Props: { stage: 'offered', cameFromInvite: boolean }
  //        | { stage: 'accepted' } | { stage: 'dismissed' }
  //        | { stage: 'joined', asHost: boolean }.
  | 'mp_room_gone_recovery'
  | 'classroom_game_move_followed'
  // exp-mp-round-issue-probe-v1 triage chip selection.
  //   Fires when player picks a follow-up chip after bad/ok mp_round rating.
  //   Props: { issue: 'bots_too_strong' | 'technical_issue', language: string }.
  | 'mp_round_issue_selected'
  // mp_round_issue_probe_shown — exposure event for the issue-probe arm, fires
  // when the triage chips actually render (bad/ok rating + issue-probe variant).
  // Was missing: only the SELECTION was tracked, so probe-shown-but-dismissed
  // (guardrail = response rate) had no denominator. Props: { language }.
  | 'mp_round_issue_probe_shown'
  // exp-mp-round-great-delight-v1 exposure — fires when a 'great' mp_round
  // rating triggers the confetti-delight variant. Props: { language }.
  | 'mp_round_great_delight_shown'
  // classroom_host_lobby_viewed — teacher lands on /multiplayer?classroom=true&
  // host=true. Fills the blind spot behind the 2026-09-10 rage-click signal on
  // that URL: no event previously distinguished a classroom HOST landing from
  // an ordinary MP lobby view. Props: { language }.
  | 'classroom_host_lobby_viewed'
  // mp_room_join_rate_limited — a direct-invite JoinRoomModal join tripped the
  // 50msg/10s socket limiter, quantifying the rage-click-into-lockout path the
  // Join button's loading spinner is meant to reduce.
  | 'mp_room_join_rate_limited'
  // Word Tower V2 engagement events — measure economy, gameplay, and lifecycle.
  //   wt2_run_ended: fires at end of run (crash/cashout/quit).
  //     Props: { daily: boolean, heightM: number, floors: number, cause: 'crash'|'cashout'|'quit' }.
  //   wt2_upgrade_bought: fires when player buys an upgrade.
  //     Props: { upgrade: string, cost: number }.
  //   wt2_continue_used: fires when player uses a continue (rescue brace).
  //     Props: { cost: number }.
  //   wt2_raid_played: fires when player raids a rival.
  //     Props: { won: boolean, coins: number }.
  //   wt2_wrecking_ball_bought: fires when a player buys a wrecking ball. Props: { cost: number }.
  //   wt2_exit: fires when player leaves any WT2 screen.
  //     Props: { from: 'home'|'run'|'crash'|'results'|'rivals'|'raid'|'upgrades'|'loading'|'error' }.
  //   word_tower_floor_placed: a new floor landed (once per floor per run).
  //     Props: { floor: number, mode: 'daily'|'free', wordLength: number }.
  | 'wt2_run_ended'
  | 'wt2_dict_load_failed' // Word Tower dictionary load failed. Props: { locale, attempt, reason }
  | 'wt2_upgrade_bought'
  | 'wt2_continue_used'
  | 'wt2_raid_played'
  | 'wt2_wrecking_ball_bought'
  | 'wt2_exit'
  | 'word_tower_floor_placed'
  // Word Craft Run card-pick funnel — was fully uninstrumented (rageclicks on
  // /word-craft had no signal to attribute). Also verifies the 2026-08-24
  // rarity-weighted draw change actually shifted the served rarity mix.
  //   wordcraft_card_pick_shown: fires when CardPickScreen mounts.
  //     Props: { rarities: string[] } — the 3 offered cards' rarities, e.g.
  //     ['common','common','rare']. Denominator for pick-rate + rarity-mix checks.
  //   wordcraft_card_picked: fires when player selects a card.
  //     Props: { cardId: string, rarity: string }. Numerator for pick-rate by rarity.
  | 'wordcraft_card_pick_shown'
  | 'wordcraft_card_picked'
  // New game modes GA announcement — one-time dismissible card on homepage for
  // returning visitors (not new players on first visit). Instruments awareness & engagement.
  //   new_modes_announcement_shown: announcement card rendered. Props: none.
  //   new_modes_announcement_clicked: player tapped a play button. Props: { mode: 'adventure'|'wordTowerV2' }.
  //   new_modes_announcement_dismissed: player closed the announcement. Props: none.
  | 'new_modes_announcement_shown'
  | 'new_modes_announcement_clicked'
  | 'new_modes_announcement_dismissed'
  //   new_modes_loot_peek: player opened the spotlight's loot chest (LootPeek). Props: { item, roll }.
  | 'new_modes_loot_peek'
  // Featured mode card engagement (homepage + daily hub).
  //   featured_mode_card_clicked: player clicked a promoted mode card. Props: { mode: string, surface: 'hub'|'desktop'|'fresh'|'returning' } (fresh/returning = NewModesSpotlight).
  | 'featured_mode_card_clicked'
  // SEO landing page CTAs (measure mode discoverability via organic search).
  //   mode_landing_play_clicked: player clicked "Play" from an SEO landing page. Props: { mode: string }.
  | 'mode_landing_play_clicked';
