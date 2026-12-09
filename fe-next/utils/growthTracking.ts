/**
 * Growth Tracking Utilities
 * Analytics events for measuring viral coefficient and user engagement
 */

import { isAuthProviderMounted } from '@/lib/auth/authProviderMounted';
import {
  canonicalSignupSurface,
  clearShownSurface,
  consumeSignupSurface,
  latchSignupSurface,
  peekSignupSurface,
  rememberShownSurface,
} from '@/lib/auth/signupSurface';
import { shouldDeferLandingGotrue } from '@/lib/auth/landingGotrueDefer';
import { getAnalyticsSessionToken } from '@/utils/analyticsAuthToken';
import logger from '@/utils/logger';
import { getStoredUtmData } from './utmCapture';
import { getGuestSessionId, getGuestName } from './guestManager';
import { getPlatform } from '@/utils/platform';
import { trackEvent as trackGA4Event } from '@/components/GoogleAnalytics';
import { awardGameEnd } from '@/lib/playGames/awardPlayGames';
import { maybeRequestReviewAfterWin } from '@/utils/nativeReview';
import { postWithAuth } from '@/utils/authFetch';
import {
  getJsonFromLocalStorage,
  saveJsonToLocalStorage,
} from '@/utils/storageHelpers';
import { incrementGamesCompletedCount, readGamesCompletedCount } from '@/utils/gamesCompletedCount';
import { incrementGamesPlayed } from '@/utils/pushNotifications/categoryPreferences';
import posthog from '@/lib/analytics/lazyPosthog';
import { grDistinctId, mirrorGrowthEvent } from '@/utils/growthRadarMirror';
import { pageContext, specificGameEventName } from '@/utils/eventContext';
import {
  setPostHogUserProps,
  setPostHogUserPropsOnce,
  setPostHogSuperProps,
  trackRageQuit,
  trackSessionDepth,
} from '@/utils/posthogEngagement';
import { markGameActive, markGameInactive, isGameActive, consumeResumedAfterHidden, setAbandonPersistSink, activeGameTiming } from '@/utils/abandonOnPagehide';
import { persistEventBeacon } from '@/utils/analyticsBeacon';
import {
  clearPendingActivation,
  isActivationCaptureArmed,
  stashPendingActivation,
} from '@/utils/activationGate';
import { trackRetentionPlay } from '@/lib/retention/tracking';
import { signalGameEnded } from '@/lib/ads/gameEndSignal';
import { markHolidayPlayed } from '@/lib/holidayEvent/markHolidayPlayed';
import { noteHolidayGame } from '@/lib/holidays/holidayClient';
import { consumeAccountFirstGamePending } from '@/lib/retention/accountFirstGame';
import {
  stampFirstWinClockStart,
  consumeFirstWinClockSeconds,
  markFirstWinPromptPending,
} from '@/lib/retention/firstWin';

// Growth event types for tracking viral loops and engagement
export type GrowthEvent =
  | 'quest_completed'
  // Acquisition
  | 'page_view'
  | 'landing_view'
  | 'qr_scan_landed' // Printed QR/barcode scan landed → redirected to daily challenge
  | 'referral_link_clicked'
  | 'room_joined_via_link'
  | 'room_joined_via_code'
  // Activation
  | 'first_game_played'
  | 'first_word_found'
  | 'first_game_won'
  // Session & Game lifecycle
  | 'session_start'
  | 'game_started'
  | 'game_completed'
  // Once per account, on its first completed game after signup.
  | 'account_first_game'
  | 'game_abandoned'
  | 'game_abandon_attempted'
  | 'mode_selected'
  // Quick Play round funnel (components/quick-play/QuickPlayHub.tsx). The raw
  // quick_play_* captures live outside the growth:* namespace the bail-point
  // funnel queries, so a 7d PostHog read showed quick_play_bail for 31 users
  // against 3 growth:mode_selected — every bailer must have passed selection.
  // These twins make each funnel step a growth: event.
  | 'board_fetch_started'
  | 'round_started'
  | 'round_completed'
  // A locked practice tile is a native `disabled` button — a tap on it
  // dispatches nothing, which rage-click detection flags with no event to
  // attribute it to (same gap quickstart_play_clicked closed for /multiplayer).
  | 'practice_tile_locked_tapped'
  | 'wordcraft_card_pick_shown'
  | 'wordcraft_card_picked'
  // FTUE quick-start screen (props/multiplayer entry). Rageclicks were showing
  // up on /multiplayer, /ja, /sv/multiplayer with no event to attribute them to.
  | 'quickstart_play_clicked'
  | 'quickstart_shuffle_clicked'
  // Word Tower wheel economy. The tunables file says "balance pass happens in
  // Phase 5 from PostHog telemetry" — but no in-mode event was ever wired, so
  // the pass was never possible. These two make the wheel economy measurable:
  // wordtower_scramble_used: a fresh ring, props { source: 'banked' | 'bought' }.
  // wordtower_wall_reached: the player has 0 banked scrambles AND cannot afford
  //   a spin, so the scramble button is DISABLED. The ring is reused and letters
  //   are never consumed, so that is a dead end with no legal move — the leading
  //   candidate for "11 of 20 daily players placed one word and left".
  | 'wordtower_scramble_used'
  | 'wordtower_wall_reached'
  // A locked Adventure world orb dispatches no onClick to the parent (same
  // dead-click gap practice_tile_locked_tapped closed) — rage clicks on
  // /adventure had no event to attribute them to.
  | 'adventure_locked_world_tapped'
  // Blast board load gate (t_67330c55): the MP "Generating grid..." spinner had
  // no telemetry, so 20 rage-click sessions/14d were invisible. wait fires once
  // per mount when the spinner clears, stuck once if still waiting at 15s.
  // Props { wait_ms, waited_for: 'grid'|'dictionary'|'both', mode, language }.
  | 'blast_board_wait'
  | 'blast_board_stuck'
  | 'dictionary_prewarm_failed' // prewarmDictionary failed (language, reason); submits fall back to the server
  | 'results_viewed'
  | 'replay_countdown_shown'
  | 'results_autoplay_cancelled'
  // Holiday arcade round funnel (components/holidays/arcade/arcadeTelemetry.ts)
  | 'holiday_arcade_round_begun'
  | 'holiday_arcade_round_ended'
  | 'holiday_arcade_again'
  // MP signup-nudge session counter. Distinct from `game_completed` so it never
  // pollutes the game-log lifecycle query (see useMultiplayerSignupNudge).
  | 'mp_session_game'
  // Retention
  | 'return_visit'
  | 'streak_continued'
  | 'mascot_reaction_shown'
  | 'mascot_gag_shown'
  | 'streak_milestone'
  | 'streak_broken'
  | 'streak_freeze_used'
  // A missed daily replayed inside the catch-up window restored the streak ({ date, streak }).
  | 'streak_repaired'
  // Streak Ignition (t_89663cfc) — first-session win-moment redesign on the
  // solo results screen. streak_ignition_shown: StreakIgnitionCard impression,
  //   props { day: number, won: boolean, variant: 'won' | 'lost' }.
  // save_streak_clicked: player acted on the streak-insurance signup card,
  //   props { source: 'solo_results' }.
  | 'streak_ignition_shown'
  // tomorrow_card_shown: post-game daily card on solo/MP results.
  //   props { seconds_to_midnight, variant: 'finish-today'|'keep-streak',
  //           streak, daily_done, source: 'solo'|'mp' }.
  | 'tomorrow_card_shown'
  // postgame_daily_cta_clicked: CTA on TomorrowCard.
  //   props { variant: 'finish-today'|'keep-streak', source: 'solo'|'mp' }.
  | 'postgame_daily_cta_clicked'
  | 'save_streak_clicked'
  // NextStepPrompt — the only cross-mode CTA in the product, and until now it
  // emitted nothing, so a 151/14d `daily_puzzle_opened` count could not be told
  // apart from "the CTA is never shown". `to` is the destination mode, `from`
  // the surface it was shown on.
  //   Props: { from: NextStepMode, to: 'daily' | 'multiplayer' | 'solo-bots',
  //             variant: 'desktop' | 'mobile' | 'landscape' }.
  | 'next_step_shown'
  | 'next_step_clicked'
  // next_game_picked: a results CTA chose the next game.
  //   Picker props: { option, from, preset? | href? }.
  | 'next_game_picked'
  | 'ranked_queue_joined'
  | 'ranked_match_found'
  | 'ranked_rating_delta_shown'
  | 'league_panel_shown'
  | 'league_rival_cta_clicked'
  | 'daily_challenge_completed'
  // Daily hub: one view per mount once played status resolves; one select per stop tap.
  | 'daily_hub_viewed'
  | 'daily_mode_selected'
  | 'daily_puzzle_opened'
  | 'daily_puzzle_completed'
  | 'daily_word_hunt_complete'
  | 'wordhunt_invalid_submitted'
  // Word Hunt first-play lesson funnel (source, step, step_index, elapsed_sec)
  | 'wordhunt_tutorial_shown'
  | 'wordhunt_tutorial_step'
  | 'wordhunt_tutorial_skipped'
  | 'wordhunt_tutorial_completed'
  | 'daily_rival_landed' // Rival challenge link landed (beat-me loop invitation)
  // exp-daily-chase-last-chance-v1: urgency variant of ChaseBanner shown when a
  // chasing player is within the last hours of the daily reset window.
  //   Props: { hoursRemaining: number; pointsGap: number | null }.
  | 'daily_last_chance_shown'
  // Player tapped the last-chance ChaseBanner CTA (routes into the day's puzzle).
  | 'daily_last_chance_clicked'
  // Adventure
  | 'adventure_guest_gate_viewed' // guest gate shown; props { surface: 'map'|'achievements' }
  | 'adventure_guest_signin_clicked' // guest clicked sign-in on gate; props { surface: 'map'|'achievements'|'demo' }
  | 'adventure_demo_started' // guest clicked "Play a free battle"; props {}
  | 'adventure_demo_finished' // demo fight ended; props { won: boolean, score: number }
  | 'adventure_level_start'
  | 'adventure_level_pass'
  | 'adventure_level_fail'
  | 'adventure_quit'
  | 'adventure_node_entered' // entered shop/chest/campfire/event; props { world, nodeKind }
  | 'adventure_run_ended' // run complete/abandoned; props { world, outcome, nodesCleared, purseCoins }
  | 'adventure_shop_purchase' // purchased item; props { item, cost }
  | 'adventure_exit' // exited from a screen; props { from: 'level'|'map'|'cinematic'|'shop'|'campfire'|'chest'|'event'|'results'|'error' }
  // Social
  | 'share_link_copied'
  | 'share_whatsapp_clicked'
  | 'share_qr_generated'
  | 'share_win_prompt_shown'
  | 'share_win_prompt_clicked'
  | 'share_card_generated'
  // Unified share funnel — fires alongside surface-specific events with a
  // `method` prop so PostHog "Share Action (Any Method)" goal can match a
  // single event regardless of the channel.
  | 'share_completed'
  // Blog header link that opens Google's "add to favorites" page for the site ({ slug, locale }).
  | 'blog_favorites_click'
  | 'friend_added'
  | 'friend_request_sent'
  | 'friend_request_accepted'
  | 'friend_chat_opened'
  // Tap a player on a board → summary card → full profile
  | 'player_summary_opened'
  | 'player_summary_profile_clicked'
  | 'friend_quick_reply_sent'
  | 'friend_invite_sent'
  | 'player_summary_challenge_clicked'
  | 'profile_challenge_clicked'
  | 'challenge_sent'
  // Engagement
  | 'achievement_earned'
  | 'achievement_shared'
  | 'leaderboard_viewed'
  | 'holiday_arcade_board_viewed'
  | 'profile_viewed'
  | 'feature_first_use'
  // Avatar "make it yours" nudge funnel (gentle, authed-only)
  | 'avatar_nudge_shown'
  | 'avatar_nudge_clicked'
  | 'avatar_nudge_dismissed'
  // Avatar editor + unlock loop (typed helpers: lib/avatar/avatarTelemetry.ts)
  | 'avatar_editor_opened'
  | 'avatar_part_changed'
  | 'avatar_saved'
  | 'avatar_unlock_revealed'
  // Avatar randomize dice tap — homepage's top rage-click signal (reach 14,
  // 2026-11-22) is all on this button with no event to attribute it to.
  | 'avatar_randomize_clicked'
  | 'hint_used'
  | 'wordwheel_drag_hint_shown'
  | 'wordwheel_drag_hint_dismissed'
  // exp-wordwheel-short-word-feedback-v1: Submit tapped while the built word is <3 letters.
  | 'wordwheel_short_word_tap'
  // Conversion
  | 'signup_prompt_shown'
  | 'signup_prompt_clicked'
  | 'signup_completed'
  | 'signup_dismissed'
  | 'signup_failed'
  // OAuth return that finished with no session. Not a signup_failed reason:
  // Edge gsi_render_timeout and this loss must stay out of the silence funnel.
  | 'auth_callback_no_session'
  | 'first_win_signup_shown'
  | 'first_win_signup_completed'
  | 'first_win_signup_dismissed'
  | 'guest_conversion'
  // Push notification permission funnel
  | 'push_prompt_shown'
  | 'push_prompt_dismissed'
  | 'push_prompt_granted'
  | 'push_prompt_failed'
  // Push notification delivery funnel (instrumented to verify smart-reminder
  // push actually reaches devices — D1 = 0% suggested cron fires but FCM
  // delivery may not land. Properties: type, campaign, gameMode if relevant.)
  | 'notification_delivered'
  | 'notification_clicked'
  // Monetization
  | 'iap_viewed'
  | 'iap_tapped'
  | 'iap_purchased'
  | 'rewarded_ad_offered'
  | 'rewarded_ad_watched'
  | 'rewarded_ad_declined'
  // Age-gate prompt funnel (AgeGatePromptWrapper), tagged { stage }. Declared
  // 13+ unlocks interstitials + personalized ads; 'dismissed' users get
  // re-asked after RE_PROMPT_INTERVAL_MS. Shipped blind on 2026-07-03 — zero
  // interstitial requests for 39 days looked identical to "working".
  | 'age_gate'
  // Native rewarded-ad lifecycle breadcrumb. One event per stage transition in
  // useAdMob.showRewarded, tagged { stage, surface }. Diagnoses the "ad won't
  // close / no reward" report: production traffic shows whether sessions reach
  // `rewarded`, then `dismissed` (X tapped, ad torn down), or stall at
  // `safety_timeout` / never fire `dismissed`. NOT a funnel step.
  | 'rewarded_ad_lifecycle'
  // Native interstitial-ad lifecycle breadcrumb. One event per stage transition
  // in useAdMob.showInterstitial, tagged { stage }. Diagnoses the "interstitials
  // show blank screens" report — interstitials previously had ZERO telemetry, so
  // production couldn't distinguish (a) ad-surface blank (no_fill / failed_to_*)
  // from (b) a clean show_called→show_resolved→dismissed where the WebView never
  // repaints, from (c) a native stall that never fires dismissed and hits
  // safety_timeout. NOT a funnel step.
  | 'interstitial_ad_lifecycle'
  // Ad-quality measurement (lib/ads/adQuality — Deloitte × Google AdMob,
  // "Quality drives value" 2025). `ad_closed`: one event per closed ad
  // experience, tagged { format, terminal: 'clean'|'broken'|'skipped', surface }.
  // `ad_outcome`: the 5-minute follow-up, tagged { played_again_within_5m,
  // minutes_to_next_game } — correlating ad exposure with session continuation
  // is the study's core dataset (churn +6-7% per disruptive exposure).
  | 'ad_closed'
  | 'ad_outcome'
  // Web display (AdSense Auto-Ads) placement audit. `units: 0` = the script
  // loaded but Auto-Ads placed nothing — the silent zero-revenue state.
  | 'web_ads_fill_audit'
  // Preference
  | 'language_changed'
  // Onboarding funnel. `onboarding_open_requested` is the PLAY-click hand-off,
  // one step upstream of `onboarding_started` — the pair splits the
  // landing_cta_clicked → onboarding_started leak three ways (see
  // trackOnboardingOpenRequested).
  | 'onboarding_open_requested'
  | 'onboarding_started'
  | 'onboarding_step_completed'
  | 'onboarding_first_word_found'
  | 'onboarding_completed'
  | 'onboarding_skipped'
  | 'onboarding_quick_play'
  // First-session → live Daily conversion (D1 hook). Properties: { variant }.
  | 'first_session_daily_shown'
  | 'first_session_daily_clicked'
  // FTUE-gate redirect (useFTUEGate bounces an unauthenticated play surface,
  // e.g. /practice, to the homepage with ?next=). Instruments whether the
  // bounce actually resumes the original destination after onboarding —
  // targets rage clicks measured on the bounce URL (no prior signal existed
  // for whether these sessions ever complete the round-trip).
  | 'ftue_redirect_landed'
  | 'ftue_redirect_resumed'
  // Guardrail for exp-teacher-gate-redirect-clarity-v1: confirms the
  // TeacherGate → /education/access redirect actually lands.
  | 'education_access_redirect_landed'
  // Modals / confirmation dialogs
  | 'modal_interaction'
  // Friction / engagement
  | 'dead_time_detected'
  // Landing-page CTA instrumentation (visitor → onboarding funnel leak)
  | 'landing_cta_clicked'
  | 'education_upsell_impression'
  | 'school_lead_submitted'
  | 'school_lead_form_viewed'
  // Education packages page (t_c354b27e). Canonical names the card asked for:
  // package_view → education_package_viewed; lead_submitted → school_lead_submitted
  // with { plan }. Do not add a second analytics stack; t_a72fccab owns funnel events.
  | 'education_package_viewed'
  // Teacher Pro funnel client steps, mirrored from lib/education/proFunnelTelemetry
  // (same names + { source, product } props as the bare PostHog events) so Growth
  // Radar can run landing → education_upsell_impression → upgrade → trial tap.
  // NOT in CANONICAL_DUAL_EMIT: the bare names are already captured by
  // proFunnelTelemetry, a dual-emit would double-count them in PostHog.
  | 'trial_cta_view'
  | 'trial_cta_tap'
  | 'edu_pro_upgrade_clicked'
  | 'edu_pro_checkout_success_seen'
  | 'edu_trial_reminder_shown'
  | 'edu_trial_reminder_cta_click'
  // Polar 14-day trial lifecycle banner on Teacher HQ (calm days 5-14) and its
  // urgent variant (<=3 days, the day-10 expiring banner). days_remaining on both.
  | 'teacher_trial_banner_shown'
  | 'teacher_trial_upgrade_clicked'
  // Pre-cancel retention interstitial (TeacherCancelOfferDialog). Bare names
  // are already captured by proFunnelTelemetry — not in CANONICAL_DUAL_EMIT.
  | 'trial_cancel_offer_viewed'
  | 'trial_cancel_offer_accepted'
  | 'trial_cancel_offer_dismissed'
  // Unconditional return-from-Polar signal (t: webhook-broken vs abandoned).
  // Fires on ?checkout=success regardless of entitlement, unlike
  // edu_pro_checkout_success_seen which waits for hasPro.
  | 'edu_pro_checkout_return_landed'
  // Pending-checkout resume + Polar back-button bounce. Server twins are
  // subscription_events rows of the same name. NOT in CANONICAL_DUAL_EMIT:
  // /api/subscription/checkout-signal captures the bare name.
  | 'pending_checkout_clicked'
  | 'checkout_returned_unpaid'
  // School pricing unify (2026-10-06): explicit GTM event names for Teacher Pro
  // CTAs + school quote. education_upsell_impression stays the impression twin.
  | 'teacher_pro_upgrade_click'
  | 'teacher_pro_checkout_started'
  | 'teacher_pro_checkout_redirect'
  | 'school_quote_requested'
  // Principal page (/education/for-principals) + the teacher's "send this to your principal" share.
  | 'principal_page_viewed'
  | 'principal_share_clicked'
  | 'principal_page_cta_clicked'
  // Teacher access gate telemetry (Growth Radar funnel)
  | 'edu_access_gate_viewed'
  | 'edu_access_signup_tapped'
  | 'edu_access_verify_resent'
  | 'edu_access_pending_finish'
  | 'edu_access_request_submitted'
  | 'edu_access_request_failed'
  // Teacher classroom ACTIVATION funnel (t_44f87dd2) — mirrored from
  // lib/education/telemetry.ts with identical props so Growth Radar's
  // run_funnel can measure class created → code copied → first student →
  // class game, the steps before every Teacher Pro ask. NOT in
  // CANONICAL_DUAL_EMIT: the bare names are already captured by telemetry.ts,
  // a dual-emit would double-count them in PostHog. Privacy: classroom_id and
  // counts only — never the join code, student names or emails.
  | 'edu_classroom_create_ui_done'
  | 'edu_join_code_shown'
  | 'edu_join_code_copied'
  | 'edu_join_code_shared'
  | 'edu_first_student_seen'
  | 'edu_classroom_join'
  | 'edu_live_game_started'
  | 'edu_teacher_onboarding_step'
  | 'edu_first_assignment_cta_shown'
  | 'edu_first_assignment_cta_clicked'
  | 'edu_digest_viewed'
  | 'edu_digest_upgrade_cta_clicked'
  | 'class_ready_together'
  | 'lesson_plan_prompt_shown'
  | 'lesson_planned'
  | 'lesson_plan_invite_added'
  | 'lesson_plan_link_copied'
  // Same class, same time (lib/education/repeatClassTelemetry.ts): Home nudge shown/clicked, email/home link landed.
  | 'repeat_class_nudge_shown'
  | 'repeat_class_nudge_clicked'
  | 'repeat_class_opened'
  // Student join funnel — mirrored from lib/education/telemetry.ts
  // (trackStudentJoinStarted + the student_join_completed branch of
  // trackEduClassroomJoin) with identical props. NOT in CANONICAL_DUAL_EMIT:
  // the bare names are already captured by telemetry.ts, a dual-emit would
  // double-count them in PostHog. Privacy: classroom_id only, never the code.
  | 'student_join_started'
  | 'student_join_completed'
  // Teacher ACTIVATION funnel — mirrored from lib/education/teacherActivationFunnel.ts
  // (client steps: posthog.capture of the bare name + this mirror, same as
  // captureActivation) and, for the first_classroom step, from the classroom
  // create route via captureEduServerEvents' growth:* twin chokepoint. Lets
  // Growth Radar run_funnel measure onboarding → first_classroom →
  // first_assignment → completed before the Teacher Pro ask. NOT in
  // CANONICAL_DUAL_EMIT: the bare names are captured at the emitters, a
  // dual-emit would double-count them in PostHog.
  | 'teacher_activation_funnel_step'
  | 'teacher_activation_funnel_completed'
  // Teacher Pro Day-0 trial activation checklist.
  // NOT in CANONICAL_DUAL_EMIT: bare names are captured directly, dual-emit would double-count.
  | 'trial_checklist_shown'
  | 'trial_checklist_step_completed'
  | 'trial_checklist_all_completed'
  // Trial first-session checklist. Same name for completion and abandonment
  // (outcome prop). NOT in CANONICAL_DUAL_EMIT: captured at the emitter.
  | 'teacher_activation_step_completed'
  // ESL winner-page depth (t_25b9ddb1). Demo start + CEFR list pick on
  // /education/esl-word-games. Props: { cefr: 'A1'|'A2'|'B1', page }.
  | 'edu_page_play_demo_started'
  | 'edu_page_play_demo_completed'
  | 'esl_list_used'
  // Cross-promo CTA tracking (e.g. Word Hunt → Word Wheel, Daily → Multiplayer)
  | 'cross_promo_click'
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
  // 'mp_round'|'singleplayer'|'daily'|'word_hunt'|'class_round', rating: 'bad'|'ok'|'great', ratingValue:
  // 1|2|3, gameMode?, language?, classroom_id?, game_code? }. NOT a funnel step — kept off
  // CANONICAL_DUAL_EMIT. Consumed by the nightly improvement loop's feedback
  // digest, so all surfaces stay one query.
  | 'game_feedback'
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

/** Onboarding funnel step identifiers (FTUE state machine). */
export type OnboardingStep =
  | 'language'
  | 'calmMode'
  | 'tutorial'
  | 'profile'
  | 'style'
  | 'quickStart'
  | 'mode_select';

export interface GrowthEventData {
  // Common properties
  timestamp?: number;
  sessionId?: string;
  userId?: string;
  isGuest?: boolean;

  // Game context
  gameCode?: string;
  roomName?: string;
  language?: string;
  playerCount?: number;

  // Event-specific data
  score?: number;
  wordCount?: number;
  achievementId?: string;
  achievementTier?: string;
  shareMethod?: 'whatsapp' | 'copy' | 'qr' | 'native' | 'facebook' | 'telegram' | 'twitter' | 'discord' | 'email' | 'sms' | 'linkedin';
  referralSource?: string;
  streakDays?: number;
  position?: number; // Leaderboard position

  // Custom properties
  [key: string]: unknown;
}

// Session tracking
let sessionId: string | null = null;
const eventQueue: Array<{ event: GrowthEvent; data: GrowthEventData }> = [];
const MAX_QUEUE_SIZE = 50;

// Guards `trackGameEnd` to one emission per mode per `trackGameStart`.
// Keyed BY MODE, not global: a single flag ate the 2nd and 3rd of three
// different modes ending in a row (caught by
// `growthTracking.pushPromptGamesPlayed.test.ts`), which is an undercount —
// the failure mode worse than the double-count this guards against. The set
// holds at most one entry per game mode, a small fixed vocabulary.
// Mid-game exits reach analytics_events too, not only consent-gated PostHog.
// The unload path needs the synchronous beacon; the regular persist awaits a token.
setAbandonPersistSink((event, payload) => persistEventBeacon(event, payload));

const endEmittedModes = new Set<string>();

// Optional per-round dedupe for multiplayer. HostView/PlayerView and the
// results screen can both try to complete the same round; pass extras.roundId
// (gameSessionId) so only one lands. Round-keyed so back-to-back MP rounds of
// the same mode still count even when a joiner missed trackGameStart.
const endEmittedRoundIds = new Set<string>();

// Modes whose current MP end landed WITHOUT a roundId (PlayerView's
// useGameEndTelemetry, which fires when the view survives to the rising edge).
// The Results screen then reports the same round WITH a roundId; without this
// slot the keyed branch skipped the mode guard and double-counted
// game_completed (and total_games_played) for every player whose PlayerView
// did fire. The keyed emit consumes the slot, so the next keyed round lands.
const endEmittedUnkeyedMpModes = new Set<string>();

// Funnel-critical events also emitted under their canonical (unprefixed)
// name so PostHog dashboards resolve without a `growth:` rewrite.
//
// t_c7d4f54a: do NOT dual-emit `game_started`. PostHog 14d showed near-1:1
// `game_started` (2,293) vs `growth:game_started` (2,254) — double-counting
// in taxonomy / GrowthRadar. Keep the existing `growth:game_started` emit
// only (no new event names). Nightly coverage already treats the growth:
// prefix as healthy for this event.
const CANONICAL_DUAL_EMIT: ReadonlySet<GrowthEvent> = new Set<GrowthEvent>([
  'game_completed',
  'game_abandoned',
  'level_up',
  'first_game_played',
  'first_game_won',
  'first_word_found',
  'session_start',
  'signup_completed',
  'first_win_signup_completed',
  // collect-revenue.sh queries unprefixed 'rewarded_ad_watched' — must dual-emit
  'rewarded_ad_watched',
  // D1-retention lever: FTUE → auto-start practice game. Queried unprefixed
  // against the t_cce75cc7 return-visit funnel.
  'onboarding_quick_play',
  // D1-retention lever: first-session results → live Daily Word Hunt.
  'first_session_daily_shown',
  'first_session_daily_clicked',
]);

/**
 * Generate or retrieve session ID
 */
const getSessionId = (): string => {
  if (sessionId) return sessionId;

  if (typeof window === 'undefined') return 'server';

  // Try to get from sessionStorage
  sessionId = sessionStorage.getItem('lexiclash_session_id');

  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem('lexiclash_session_id', sessionId);
    // Fires once per browser-tab session, on first-ever generation (never on
    // an existing sessionStorage id) — the 'session_start' GrowthEvent had 0
    // call sites anywhere in the codebase (2026-08-01 coverage audit).
    trackGrowthEvent('session_start', {});
  }

  return sessionId;
};

/**
 * Get referral source from URL
 */
export const getReferralSource = (): string | null => {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  return params.get('ref') || params.get('utm_source') || null;
};

const SIGNUP_IMPRESSION_SEQ_KEY = 'lexiclash_signup_impression_seq';
let memoryImpressionSeq = 0;

/** 1-based count of signup prompts shown in this browser session. */
export const nextSignupImpressionSeq = (): number => {
  if (typeof window === 'undefined') return ++memoryImpressionSeq;
  try {
    const n = (parseInt(sessionStorage.getItem(SIGNUP_IMPRESSION_SEQ_KEY) || '0', 10) || 0) + 1;
    sessionStorage.setItem(SIGNUP_IMPRESSION_SEQ_KEY, String(n));
    return n;
  } catch {
    return ++memoryImpressionSeq;
  }
};

/**
 * Track a growth event
 */
export const trackGrowthEvent = (
  event: GrowthEvent,
  data: GrowthEventData = {},
  opts?: { mirror?: boolean; posthogGrowth?: boolean },
): void => {
  // Seeing a results screen ends the round, whoever reported it. `trackGameEnd`
  // used to be the only thing clearing the active-game flag, but it is driven by
  // `useGameEndTelemetry`, which keys off `tournament.finalScores` /
  // `waitingForResults` — a different source from the one the results screen
  // itself renders on. When results appeared and that gate did not flip, the
  // flag stayed set and the in-game view's unmount logged a FINISHED round as
  // `game_abandoned`: 1,218 in 30d, spiking at the exact round length, none with
  // a `game_completed` beside them, yet 96.8% had reached a results screen.
  // Clearing here covers every mode through one chokepoint instead of relying on
  // the five results components to stay in step (Class 3 in
  // `.claude/rules/60-recurring-pitfalls.md`). A genuine mid-round exit emits no
  // results event, so real abandons are untouched.
  if (event === 'results_viewed' || event === 'mp_results_viewed') {
    markGameInactive();
  }

  // t_147a0f0c: per-session impression ordinal so #1319 can be graded per user
  // (one player produced 147 prompt_shown in 9h on 10-16).
  if (event === 'signup_prompt_shown' && data.impression_seq == null) {
    data = { ...data, impression_seq: nextSignupImpressionSeq() };
  }

  const enrichedData: GrowthEventData = {
    ...pageContext(),
    ...data,
    timestamp: Date.now(),
    sessionId: getSessionId(),
    referralSource: data.referralSource || getReferralSource() || undefined,
  };

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    logger.info(`[GROWTH] ${event}`, enrichedData);
  }

  // Add to queue for batch processing
  eventQueue.push({ event, data: enrichedData });

  // Trim queue if too large
  if (eventQueue.length > MAX_QUEUE_SIZE) {
    eventQueue.shift();
  }

  // Send to LogRocket if available
  if (typeof window !== 'undefined' && (window as unknown as { LogRocket?: { track: (event: string, data: object) => void } }).LogRocket) {
    try {
      (window as unknown as { LogRocket: { track: (event: string, data: object) => void } }).LogRocket.track(`growth:${event}`, enrichedData);
    } catch {
      // Silently fail if LogRocket not properly initialized
    }
  }

  // Send to PostHog (no-ops when opted out or not initialized).
  // `posthogGrowth: false` keeps the `growth:` copy out of PostHog: Growth
  // Radar's PostHog ingest accepts every growth:* event, so a client-side
  // growth:signup_completed would be imported as a SECOND row on top of the
  // server-canonical one (t_b6131f7d — GR counted 88 signups vs 49 accounts).
  // The bare canonical dual-emit below still fires, so PostHog funnels that
  // query the unprefixed name are unaffected.
  try {
    if (opts?.posthogGrowth !== false) {
      posthog.capture(`growth:${event}`, enrichedData);
    }
    // Dual-emit canonical name for funnel/retention dashboards that query
    // unprefixed events. Whitelisted to avoid doubling event volume.
    if (CANONICAL_DUAL_EMIT.has(event)) {
      posthog.capture(event, enrichedData);
    }
  } catch {
    // Silently fail if PostHog not initialized
  }

  const specific = specificGameEventName(event, enrichedData);
  if (specific) {
    try {
      posthog.capture(`growth:${specific}`, enrichedData);
    } catch {
      // Silently fail if PostHog not initialized
    }
    mirrorGrowthEvent(specific, enrichedData);
  }

  // Mirror the funnel spine to Growth Radar (window.gr). PostHog is
  // consent-gated, so without this twin ~97% of human visitors never reach
  // Growth Radar's product funnel (t_eb26d5c5: coverage sat at 3%).
  // Best-effort: allowlist-only, PII-stripped, queued until gr.js loads,
  // never throws, never blocks the game path.
  // `mirror: false` is the undeduped signup funnel step — and since
  // t_b6131f7d, signup_completed is NEVER mirrored from the client at all:
  // the GR copy is server-canonical (once per account, /api/auth/attribution).
  if (opts?.mirror !== false) mirrorGrowthEvent(event, enrichedData);

  // Send to GA4 for unified analytics
  // Convert GrowthEventData to Record<string, string | number | boolean>
  const ga4Data: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(enrichedData)) {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      ga4Data[key] = value;
    }
  }
  trackGA4Event(`growth_${event}`, ga4Data);

  // Persist to Supabase via analytics API (fire and forget)
  persistToSupabase(event, enrichedData);

  // Store key events in localStorage for analysis
  storeEventLocally(event, enrichedData);
};

/**
 * Authenticated identity for analytics, set from AuthContext when a user +
 * profile resolve, cleared on logout. analytics_events events are otherwise
 * fully anonymous (session-keyed only) — without this, even logged-in players
 * are recorded with no player_id and render as "Guest" in the admin game log.
 */
let analyticsIdentity: { userId: string; username: string | null } | null = null;

export const setAnalyticsIdentity = (
  userId: string | null,
  username?: string | null,
): void => {
  analyticsIdentity = userId ? { userId, username: username ?? null } : null;
};

export const getAnalyticsIdentity = (): { userId: string; username: string | null } | null =>
  analyticsIdentity;

/**
 * Best-effort bearer header for analytics writes.
 *
 * The server (backend/routes/analytics.ts) derives the player identity ONLY from
 * a verified token — it ignores any client-sent player_id and strips client
 * userId/username (those are spoofable). So without this header an authed player
 * is recorded anonymously and renders as "Guest" in the admin game log. Reads the
 * locally-cached session (no network round-trip); guests get no header.
 */
/**
 * Current UI locale for analytics, read outside React. game_started call sites
 * passed `{ language }` but game_completed sites did not, so the terminal event
 * the admin game log displays had no language and every game rendered as English.
 * Stamping this centrally guarantees EVERY event carries the locale.
 */
const getCurrentLanguage = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem('boggle_language');
    if (stored) return stored;
  } catch {
    /* localStorage unavailable (private mode / SSR) — fall through */
  }
  if (typeof document !== 'undefined' && document.documentElement.lang) {
    return document.documentElement.lang;
  }
  return null;
};

const getAnalyticsAuthHeaders = async (): Promise<Record<string, string>> => {
  try {
    // Landing PSI: do not import @supabase/gotrue until AuthProvider's chunk
    // has evaluated (first pointer/key). Guests have no token anyway.
    if (
      typeof window !== 'undefined' &&
      shouldDeferLandingGotrue(window.location.pathname, isAuthProviderMounted())
    ) {
      return {};
    }
    const token = await getAnalyticsSessionToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
};

/**
 * Persist event to Supabase analytics_events table via API
 * Fire-and-forget — never blocks the UI
 */
const persistToSupabase = (event: GrowthEvent, data: GrowthEventData): void => {
  if (typeof window === 'undefined') return;

  // Throttle: skip high-frequency events that would overwhelm the DB
  const skipPersist: GrowthEvent[] = ['page_view']; // page_view already tracked via trackPageView
  if (skipPersist.includes(event)) return;

  const utmData = getStoredUtmData();
  const guestSessionId = getGuestSessionId();

  // Build metadata from event data (exclude fields stored as top-level columns)
  const { sessionId: _sid, referralSource: _ref, timestamp: _ts, ...metadata } = data;

  // Enrich metadata with platform, guest_name + authed identity (forward-only).
  // username/userId let the admin log show real names for logged-in players
  // (analytics_events is otherwise anonymous → everyone rendered as "Guest").
  const identity = analyticsIdentity;
  const enrichedMetadata = {
    ...metadata,
    platform: getPlatform(),
    guest_name: getGuestName(),
    // Prefer a language a caller passed explicitly; else the current UI locale.
    language: (typeof metadata.language === 'string' && metadata.language) || getCurrentLanguage(),
    username: identity?.username ?? (typeof metadata.username === 'string' ? metadata.username : null),
    userId: identity?.userId ?? (typeof metadata.userId === 'string' ? metadata.userId : null),
  };

  // Attach the verified bearer token (when signed in) so the server can resolve
  // the real player identity; the body player_id is a hint the server re-verifies.
  void (async () => {
    try {
      const authHeaders = await getAnalyticsAuthHeaders();
      const p = fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          event_type: event,
          session_id: guestSessionId || data.sessionId || null,
          player_id: identity?.userId ?? null,
          utm_source: utmData?.utm_source || utmData?.ref || null,
          utm_medium: utmData?.utm_medium || null,
          utm_campaign: utmData?.utm_campaign || null,
          referrer: utmData?.referrer || null,
          metadata: enrichedMetadata,
        }),
      });
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Silently fail — analytics should never break the game
    }
  })();
};

/**
 * Store important events locally for offline analysis
 */
const storeEventLocally = (event: GrowthEvent, data: GrowthEventData): void => {
  if (typeof window === 'undefined') return;

  // Only store key funnel events
  const keyEvents: GrowthEvent[] = [
    'first_game_played',
    'first_game_won',
    'share_whatsapp_clicked',
    'share_link_copied',
    'signup_completed',
    'streak_milestone',
  ];

  if (!keyEvents.includes(event)) return;

  const storageKey = 'lexiclash_growth_events';
  const existing = getJsonFromLocalStorage<Array<{ event: GrowthEvent; data: GrowthEventData; timestamp: number }>>(storageKey, []);
  existing.push({ event, data, timestamp: Date.now() });

  // Keep only last 100 events
  const trimmed = existing.slice(-100);
  saveJsonToLocalStorage(storageKey, trimmed);
};

/** Share method type for tracking */
export type ShareMethod = 'whatsapp' | 'copy' | 'qr' | 'native' | 'facebook' | 'telegram' | 'twitter' | 'discord' | 'email' | 'sms' | 'linkedin';

/**
 * Track share event with method
 */
export const trackShare = (method: ShareMethod, gameCode?: string): void => {
  const eventMap: Record<string, GrowthEvent> = {
    whatsapp: 'share_whatsapp_clicked',
    copy: 'share_link_copied',
    qr: 'share_qr_generated',
    native: 'share_link_copied',
    facebook: 'share_link_copied',
    telegram: 'share_link_copied',
    twitter: 'share_link_copied',
    discord: 'share_link_copied',
    email: 'share_link_copied',
    sms: 'share_link_copied',
  };

  const event = eventMap[method];
  if (event) {
    trackGrowthEvent(event, {
      shareMethod: method,
      gameCode,
    });
    // Funnel event for share action
    const platformMap: Record<string, string> = {
      copy: 'clipboard', native: 'native', whatsapp: 'whatsapp',
      facebook: 'native', telegram: 'native', twitter: 'native',
      discord: 'native', email: 'native', sms: 'native',
    };
    trackGA4Event('funnel_share', { platform: platformMap[method] || 'native' });
  }
};

/**
 * Track achievement earned
 */
export const trackAchievement = (achievementId: string, tier?: string): void => {
  trackGrowthEvent('achievement_earned', {
    achievementId,
    achievementTier: tier,
  });
};

/**
 * Track streak milestone
 */
export const trackStreakMilestone = (streakDays: number): void => {
  // Only track milestones at 3, 7, 14, 30 days
  const milestones = [3, 7, 14, 30, 50, 100];

  if (milestones.includes(streakDays)) {
    trackGrowthEvent('streak_milestone', { streakDays });
  }
};

/**
 * Track game completion
 */
export const trackGameCompletion = (
  isWinner: boolean,
  score: number,
  wordCount: number,
  isFirstGame: boolean,
  gameMode?: string
): void => {
  const mode = gameMode || 'unknown';
  if (isWinner && !isFirstGame) {
    trackGrowthEvent('streak_continued', { score, wordCount, mode, gameMode: mode });
  }
};

/**
 * Track signup funnel.
 *
 * `prompt_shown` is fired by useSignupPrompt when the modal opens. It also
 * stickies the variant in sessionStorage so that a later auth-success can
 * resolve the funnel to `completed`. `dismissed` fires when the modal is
 * closed without auth — separates "didn't see" from "saw but bounced".
 */
const SIGNUP_FUNNEL_PENDING_KEY = 'lexiclash_signup_funnel_pending';

function latchSignupFunnelPending(variant: string | null): void {
  if (typeof window === 'undefined') return;
  if (variant) {
    sessionStorage.setItem(SIGNUP_FUNNEL_PENDING_KEY, variant);
    // localStorage backup: OAuth redirect (Discord / Edge GSI fallback) can
    // land in a tab where sessionStorage was partitioned or cleared; the
    // host-filtered prompt→completed join then looks disjoint (t_c75cbe59).
    try {
      localStorage.setItem(SIGNUP_FUNNEL_PENDING_KEY, variant);
    } catch {
      // private mode / quota — sessionStorage alone is best-effort
    }
  } else {
    sessionStorage.removeItem(SIGNUP_FUNNEL_PENDING_KEY);
    try {
      localStorage.removeItem(SIGNUP_FUNNEL_PENDING_KEY);
    } catch {
      // ignore
    }
  }
}

function readSignupFunnelPending(): string | null {
  if (typeof window === 'undefined') return null;
  const fromSession = sessionStorage.getItem(SIGNUP_FUNNEL_PENDING_KEY);
  if (fromSession) return fromSession;
  try {
    return localStorage.getItem(SIGNUP_FUNNEL_PENDING_KEY);
  } catch {
    return null;
  }
}

/** One id per surface. Omitted props fall back to the post-game sheet, not a click-only alias. */
function signupSurfaceFromProps(
  props: Record<string, unknown> | undefined,
  _isFirstWin: boolean,
): string {
  const explicit = props?.surface ?? props?.trigger;
  const canonical = canonicalSignupSurface(typeof explicit === 'string' ? explicit : null);
  return canonical ?? 'soft-sheet';
}

/**
 * Track signup funnel.
 *
 * t_c75cbe59: ALWAYS emit the canonical pair `signup_prompt_shown` /
 * `signup_completed` / `signup_dismissed` that UR host-filters on. First-win
 * used to emit only `first_win_signup_*`, so ordered
 * signup_prompt_shown→signup_completed was structurally 0% while raw
 * completions (from maybeTrackSignupCompleted) looked fine — populations
 * disjoint. Soft-sheet/#1051 did not reconnect those event names.
 *
 * When `isFirstWin`, also emit the legacy `first_win_signup_*` companions
 * (existing events — not a new taxonomy) so older dashboards keep working.
 */
export const trackSignupFunnel = (
  step: 'prompt_shown' | 'completed' | 'dismissed',
  isFirstWin: boolean,
  /** Extra properties merged into the emitted event (trigger, surface, …). */
  props?: Record<string, unknown>
): void => {
  const variant = isFirstWin ? 'first_win' : 'multi_game';
  const merged: Record<string, unknown> = {
    ...props,
    is_first_win: isFirstWin,
    funnel_variant: variant,
  };
  if (step === 'prompt_shown') {
    latchSignupFunnelPending(variant);
  } else {
    latchSignupFunnelPending(null);
  }
  if (step === 'prompt_shown') {
    // t_39705c3f: one id per surface. Click aliases (multi_games_sheet,
    // first_win_sheet) collapse onto the id shown already fires.
    merged.surface = signupSurfaceFromProps(props, isFirstWin);
    if (merged.source == null) merged.source = merged.surface;
    else merged.source = canonicalSignupSurface(String(merged.source)) ?? merged.source;
    rememberShownSurface(String(merged.surface));
    trackGrowthEvent('signup_prompt_shown', merged);
    if (isFirstWin) trackGrowthEvent('first_win_signup_shown', merged);
  } else if (step === 'completed') {
    // AuthProvider also calls maybeTrackSignupCompleted on the same transition.
    // That emitter is recency-gated and per-user deduped. This one is not, so
    // mirroring both counted one signup twice. PostHog still gets this step
    // under the bare canonical name — but NOT as growth:signup_completed:
    // Growth Radar imports every growth:* event from PostHog, and the
    // server-canonical growth:signup_completed (emitted once per account by
    // /api/auth/attribution, t_b6131f7d) is the only copy that may exist.
    trackGrowthEvent('signup_completed', merged, { mirror: false, posthogGrowth: false });
    if (isFirstWin) trackGrowthEvent('first_win_signup_completed', merged, { mirror: false });
  } else {
    // t_147a0f0c: dismissals carry the surface/source that served the prompt so
    // dismiss rate can be split per surface like shown/clicked.
    const surface = signupSurfaceFromProps(props, isFirstWin);
    merged.surface = surface;
    clearShownSurface();
    // `source` is the attribution key shared with prompt_shown/clicked/failed/
    // completed; prefer an explicit one, then the tap latch, then the surface.
    if (merged.source == null) merged.source = peekSignupSource() ?? surface;
    else merged.source = canonicalSignupSurface(String(merged.source)) ?? merged.source;
    trackGrowthEvent('signup_dismissed', merged);
    if (isFirstWin) trackGrowthEvent('first_win_signup_dismissed', merged);
  }
};

/**
 * Track an OAuth-CTA tap on any signup prompt surface (sheet / dialog / toast).
 * t_da22db9a: the prompt funnel was blind between `prompt_shown` and
 * `signup_completed` — we could not distinguish "never clicked" from
 * "clicked but OAuth failed". `source` identifies the surface that served
 * the tap (e.g. 'first_win_sheet', 'mp_sheet').
 */
/**
 * Post-results inline signup CTA (`results_inline`, after #1247's soft sheet
 * graded FAIL: 20 shown / 0 clicks). The inline card must never render before
 * `growth:game_completed` and never mid-round, so trackGameEnd stamps a
 * completion signal (memory + sessionStorage for results-page reloads) and
 * broadcasts it; results surfaces can mount a tick before trackGameEnd runs
 * (see #1260), so the card listens for the broadcast instead of racing it.
 */
export const GAME_COMPLETED_SIGNAL = 'lexiclash:game-completed';
const GAME_COMPLETED_AT_KEY = 'lexiclash_last_game_completed_at';
let lastGameCompletedAt: number | null = null;

export const markGameCompletedSignal = (nowMs: number = Date.now()): void => {
  lastGameCompletedAt = nowMs;
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(GAME_COMPLETED_AT_KEY, String(nowMs));
  } catch {
    /* storage unavailable — in-memory signal still works */
  }
  try {
    window.dispatchEvent(new CustomEvent(GAME_COMPLETED_SIGNAL, { detail: { at: nowMs } }));
  } catch {
    /* never block the game path */
  }
};

export const getLastGameCompletedAt = (): number | null => {
  if (lastGameCompletedAt !== null) return lastGameCompletedAt;
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(GAME_COMPLETED_AT_KEY);
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
};

/** True only once a game has emitted `game_completed` and no round is live. */
export const isPostGameCompleted = (): boolean =>
  getLastGameCompletedAt() !== null && !isGameActive();

export const __resetGameCompletedSignalForTests = (): void => {
  lastGameCompletedAt = null;
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(GAME_COMPLETED_AT_KEY);
  } catch {
    /* noop */
  }
};

/**
 * Signup-source latch: set when a player taps a sign-in button on a prompt
 * surface that owns attribution (e.g. `results_inline`), read once by
 * AuthContext so `signup_completed` carries `source: 'results_inline'`.
 */
export const SIGNUP_SOURCE_PENDING_KEY = 'lexiclash_signup_source_pending';

export const latchSignupSource = (source: string): void => {
  latchSignupSurface(source);
};

/** Read the latched signup source without clearing it (dismiss/failure tagging). */
export const peekSignupSource = (): string | null => peekSignupSurface();

export const consumeSignupSource = (): string | null => consumeSignupSurface();

export const trackSignupPromptClicked = (source: string): void => {
  // t_39705c3f: surface and source are the same canonical id shown already fired.
  const id = canonicalSignupSurface(source) ?? source;
  latchSignupSurface(id);
  trackGrowthEvent('signup_prompt_clicked', { source: id, surface: id });
};

/**
 * t_147a0f0c: a tap that never becomes `signup_completed` was invisible
 * (7 clicks / 0 signups on 10-16, flow after the tap unobserved). Emitted from
 * the GSI credential exchange error, a GSI callback without a credential
 * (cancel), and the Edge redirect-OAuth error. `source` defaults to the tap latch.
 */
export const trackSignupFailed = (
  reason: string,
  props: { source?: string | null; provider?: string; message?: string } = {},
): void => {
  const source = canonicalSignupSurface(props.source ?? peekSignupSource()) ?? props.source ?? peekSignupSource() ?? 'unknown';
  trackGrowthEvent('signup_failed', {
    source,
    reason,
    provider: props.provider ?? 'google',
    ...(props.message ? { message: String(props.message).slice(0, 200) } : {}),
  });
};

/**
 * Resolve a pending signup-prompt funnel to `completed` after the user
 * authenticates. Called from AuthContext on guest → authed transition.
 * No-op if no prompt was shown (covers users who signed up via header
 * button, not via the post-game prompt).
 */
export const consumePendingSignupCompletion = (): void => {
  if (typeof window === 'undefined') return;
  const pending = readSignupFunnelPending();
  if (!pending) return;
  latchSignupFunnelPending(null);
  trackSignupFunnel('completed', pending === 'first_win');
};

/**
 * Unconditional signup-completion emit for the PostHog "Signup Completed"
 * goal. The existing `trackSignupFunnel('completed')` only fires when the
 * post-game prompt was shown first, so users signing up via header / menu /
 * onboarding never produced a completion event (PostHog 30d 2026-05-05:
 * 22 prompt_shown × 6 users → 0 completed; meanwhile 15 unique authed users
 * the same window). Fire this on every guest → authed transition with a
 * `source` prop so the funnel can attribute by signup origin.
 *
 * t_b6131f7d: the Growth Radar copy of signup_completed is SERVER-canonical —
 * /api/auth/attribution emits growth:signup_completed exactly once per account
 * (first writer of profiles.signup_surface wins). The client must feed neither
 * GR pipe: no window.gr mirror (mirror:false — the per-device localStorage
 * dedupe double-counts one account across two browsers) and no growth: copy in
 * PostHog (posthogGrowth:false — GR's PostHog ingest imports every growth:*
 * event). PostHog keeps the bare canonical `signup_completed` via the
 * dual-emit whitelist, so PostHog dashboards are unchanged. The event still
 * carries gr_distinct_id when the browser has a consented tracker id, so
 * Growth Radar imports it onto the same visitor as the server event instead
 * of counting one signup as two people.
 */
export const trackSignupCompleted = (source: string = 'unknown'): void => {
  const surface = canonicalSignupSurface(source) ?? source;
  const trackerId = grDistinctId();
  trackGrowthEvent(
    'signup_completed',
    { source: surface, surface, ...(trackerId ? { gr_distinct_id: trackerId } : {}) },
    { mirror: false, posthogGrowth: false },
  );
};

/** localStorage key holding the JSON array of userIds already counted as a
 *  completed signup on this device (dedup set). */
export const SIGNUP_COUNTED_KEY = 'lexiclash_signup_counted';
/** An account older than this when first seen authed is a returning user, not
 *  a fresh signup. Generous (1h) so OAuth + email-confirm + magic-link flows
 *  all comfortably fit, while days-old accounts are excluded. */
export const SIGNUP_RECENT_WINDOW_MS = 60 * 60 * 1000;
const SIGNUP_FUTURE_SKEW_MS = 5 * 60 * 1000;

/**
 * Is this a *just-created* account (vs a returning session being restored)?
 *
 * A genuine signup resolves authed within seconds-to-minutes of `created_at`;
 * a returning user's restored session carries a `created_at` days/months old.
 * Missing/unparseable timestamps return `false` — we never fire a "signup" we
 * cannot confirm is fresh (biases the conversion metric toward purity).
 */
export const isRecentAccount = (
  createdAt: string | null | undefined,
  nowMs: number,
  windowMs: number = SIGNUP_RECENT_WINDOW_MS,
): boolean => {
  if (!createdAt) return false;
  const created = Date.parse(createdAt);
  if (Number.isNaN(created)) return false;
  const age = nowMs - created;
  // Allow small negative age (client/server clock skew) for genuinely new rows.
  return age >= -SIGNUP_FUTURE_SKEW_MS && age < windowMs;
};

/**
 * Fire `signup_completed` at most once per genuine signup.
 *
 * Replaces the raw `trackSignupCompleted` call in AuthContext, which re-fired
 * on every cold load because its `wasGuest` gate trusts an in-memory ref that
 * resets on mount (PostHog 30d: 380 events / 9 users). Two guards:
 *   1. recency — old accounts (returning users) are excluded outright;
 *   2. dedup — a per-device userId set, so reloads and multi-account devices
 *      each count a given account only once.
 * PostHog-only since t_b6131f7d (see trackSignupCompleted): Growth Radar's
 * copy is emitted once per account by the server. Callers must skip anonymous
 * users entirely (is_anonymous) — an anonymous classroom session is not a
 * signup; AuthProvider enforces this via isCountableSignupUser.
 * Returns whether the event was emitted (for callers/tests).
 */
export const maybeTrackSignupCompleted = (args: {
  userId: string;
  createdAt?: string | null;
  source?: string;
  nowMs?: number;
  recentWindowMs?: number;
}): boolean => {
  const { userId, createdAt, source = 'unknown', nowMs = Date.now(), recentWindowMs } = args;
  if (typeof window === 'undefined' || !userId) return false;
  if (!isRecentAccount(createdAt, nowMs, recentWindowMs)) return false;

  try {
    const raw = localStorage.getItem(SIGNUP_COUNTED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const counted: string[] = Array.isArray(parsed) ? parsed : [];
    if (counted.includes(userId)) return false;
    // Cap to bound storage (multi-account dev devices) — keep most recent 50.
    localStorage.setItem(SIGNUP_COUNTED_KEY, JSON.stringify([...counted, userId].slice(-50)));
  } catch {
    // localStorage unavailable (private mode / quota). The recency guard still
    // blocks old accounts; without dedup we may re-emit on reloads within the
    // window — best-effort, far better than the unbounded pre-fix re-fire.
  }

  trackSignupCompleted(source);
  return true;
};

/**
 * Get growth metrics summary (for admin dashboard)
 */
export const getGrowthMetricsSummary = (): {
  totalShares: number;
  totalAchievements: number;
  avgStreakDays: number;
  conversionEvents: number;
} => {
  if (typeof window === 'undefined') {
    return { totalShares: 0, totalAchievements: 0, avgStreakDays: 0, conversionEvents: 0 };
  }

  const events = getJsonFromLocalStorage<Array<{ event: string; data: { streakDays?: number } }>>(
    'lexiclash_growth_events',
    []
  );

  const shareEvents = events.filter((e) =>
    ['share_whatsapp_clicked', 'share_link_copied'].includes(e.event)
  );

  const achievementEvents = events.filter((e) => e.event === 'achievement_earned');

  const streakEvents = events.filter((e) => e.event === 'streak_milestone');

  const conversionEvents = events.filter((e) =>
    ['signup_completed', 'first_win_signup_completed'].includes(e.event)
  );

  const avgStreak =
    streakEvents.length > 0
      ? streakEvents.reduce((sum, e) => sum + (e.data?.streakDays || 0), 0) / streakEvents.length
      : 0;

  return {
    totalShares: shareEvents.length,
    totalAchievements: achievementEvents.length,
    avgStreakDays: Math.round(avgStreak),
    conversionEvents: conversionEvents.length,
  };
};

/**
 * Generate a unique referral code for sharing
 */
export const generateReferralCode = (userId?: string): string => {
  const base = userId || getSessionId();
  const hash = base.split('').reduce((acc, char) => {
    return ((acc << 5) - acc + char.charCodeAt(0)) | 0;
  }, 0);

  return Math.abs(hash).toString(36).substring(0, 6).toUpperCase();
};

/**
 * Get share URL with referral tracking
 * @param gameCode - The game code
 * @param referralCode - Optional referral code
 * @param utmSource - UTM source for tracking (defaults to 'referral')
 */
export const getShareUrlWithTracking = (gameCode: string, referralCode?: string, utmSource: string = 'referral'): string => {
  if (typeof window === 'undefined') return '';

  const baseUrl = window.location.origin;
  const params = new URLSearchParams();
  params.set('room', gameCode);

  if (referralCode) {
    params.set('ref', referralCode);
  }

  // Add UTM tracking for analytics
  params.set('utm_source', utmSource);
  params.set('utm_medium', 'referral');
  params.set('utm_campaign', 'player_invite');

  return `${baseUrl}?${params.toString()}`;
};

/**
 * Track analytics event to server (for guest player tracking)
 * This sends events to the backend for database storage
 */
export const trackAnalyticsEvent = async (
  eventType: string,
  guestName?: string,
  metadata: Record<string, unknown> = {}
): Promise<void> => {
  if (typeof window === 'undefined') return;

  try {
    const utmData = getStoredUtmData();
    const sessionId = getGuestSessionId();
    const storedGuestName = getGuestName();

    const payload = {
      event_type: eventType,
      session_id: sessionId,
      guest_name: guestName || storedGuestName || null,
      utm_source: utmData?.utm_source || utmData?.ref || null,
      utm_medium: utmData?.utm_medium || null,
      utm_campaign: utmData?.utm_campaign || null,
      referrer: utmData?.referrer || null,
      metadata,
    };

    // Fire and forget - don't block on response. Attach the verified bearer
    // token (when signed in) so the server can resolve real player identity.
    const authHeaders = await getAnalyticsAuthHeaders();
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify(payload),
    }).catch((err) => {
      logger.warn('[ANALYTICS] Failed to track event:', err);
    });
  } catch (error) {
    logger.warn('[ANALYTICS] Error tracking event:', error);
  }
};

/**
 * Track guest player joining a game
 */
export const trackGuestJoin = (
  guestName: string,
  gameCode: string,
  language?: string
): void => {
  trackAnalyticsEvent('guest_join', guestName, { gameCode, language });
  trackGrowthEvent('room_joined_via_link', { gameCode, isGuest: true });
};

/**
 * Track guest player game completion
 */
export const trackGuestGameComplete = (
  guestName: string,
  gameCode: string,
  score: number,
  wordCount: number,
  isWinner: boolean
): void => {
  trackAnalyticsEvent('guest_game_complete', guestName, {
    gameCode,
    score,
    wordCount,
    isWinner,
  });
};

/**
 * Track page view with UTM data
 */
export const trackPageView = (path?: string): void => {
  if (typeof window === 'undefined') return;

  const guestName = getGuestName();
  trackAnalyticsEvent('page_view', guestName || undefined, {
    path: path || window.location.pathname,
    search: window.location.search,
  });
};

// In-memory session game counter — resets on tab reload, which is the
// correct granularity for "binge session" analysis.
let sessionGameCount = 0;

/**
 * Fire activation funnel events once per device.
 *
 * Callers: trackGameEnd (all modes), tutorial completion (engineered win),
 * and the first valid word in the shared single-player core. A finished
 * timer is `game_completed`; activation is "they played".
 * Dedup via localStorage so whichever fires first wins the slot — but only
 * after PostHog will keep the capture. Burning the slot on a pre-init drop
 * is how completers show `game_completed` and never `first_game_played`.
 */
export const markFirstGameActivation = (args: {
  won: boolean;
  score: number;
  wordCount: number;
  mode: string;
}): void => {
  if (typeof window === 'undefined') return;
  if (!isActivationCaptureArmed()) {
    stashPendingActivation(args);
    return;
  }
  const { won, score, wordCount, mode } = args;
  const playedKey = 'lexiclash_first_game_played';
  const wonKey = 'lexiclash_first_game_won';

  try {
    clearPendingActivation();
    if (!localStorage.getItem(playedKey)) {
      localStorage.setItem(playedKey, '1');
      trackGrowthEvent('first_game_played', { score, wordCount, gameMode: mode });
      trackGA4Event('funnel_first_game', { mode });
      // Pay the referrer, if this player arrived through someone's link. This is
      // the only place that detects a genuine first game exactly once, and the
      // endpoint had never been called by anything — 0 milestone rewards had ever
      // been granted. It no-ops server-side for players who weren't referred.
      // Fire-and-forget: a reward report must never block the end-of-game path.
      // `requireSession`: a referral reward is credited against a profile, so this endpoint
      // is meaningless without a session — and most first games are played logged out. It
      // fired anyway and 401'd, which is the single most common network error in session
      // replay (103 sessions in one week).
      void postWithAuth('/api/referral/milestone', {
        milestone: 'first_game_played',
        metadata: { totalScore: score },
      }, { requireSession: true }).catch(() => {});
    }
    if (won && !localStorage.getItem(wonKey)) {
      localStorage.setItem(wonKey, '1');
      // First-win-fast: how long from first game start to this win (D1 target
      // is a win-feeling moment inside 60s). Null when the clock never stamped.
      const timeToFirstWinSec = consumeFirstWinClockSeconds();
      trackGrowthEvent('first_game_won', {
        score,
        wordCount,
        gameMode: mode,
        time_to_first_win_sec: timeToFirstWinSec,
        under_60s: timeToFirstWinSec != null ? timeToFirstWinSec < 60 : undefined,
      });
      // Re-engagement: arm the push-opt-in prompt to fire right after the win
      // (PushNotificationPrompt listens for FIRST_WIN_EVENT / polls the flag).
      markFirstWinPromptPending();
    }
  } catch {
    /* localStorage unavailable (private mode, quota) — activation best-effort */
  }
};

/**
 * Marketing-name → engine-name vocab map for the home screen mode cards.
 *
 * `trackModeSelected` receives the marketing name (what the card says, e.g.
 * "quickPlay", "arena"). `trackGameStart` receives the engine name (e.g.
 * "singleplayer", "multiplayer"). Without a translation, PostHog funnels
 * broken-down by either prop never link the two events, hiding the real
 * conversion (PostHog 2026-04-27 sweep: blast 27→0, connections 18→0).
 *
 * Add new mode cards here whenever a marketing label diverges from its engine
 * label. If marketing == engine, you can omit the entry — `engineModeFor`
 * falls back to the input.
 */
const MODE_SELECTED_TO_ENGINE: Record<string, string> = {
  quickPlay: 'singleplayer',
  practice: 'singleplayer',
  arena: 'multiplayer',
  // identity-mapped (kept explicit for self-documentation):
  blast: 'blast',
  adventure: 'adventure',
  connections: 'connections',
  brainGym: 'brainGym',
};

export function engineModeFor(uiMode: string): string {
  return MODE_SELECTED_TO_ENGINE[uiMode] ?? uiMode;
}

/**
 * Track game start across any mode (SP, MP, daily, adventure, drill, blast)
 */
export const trackGameStart = (
  mode: string,
  extras: Record<string, unknown> = {}
): void => {
  sessionGameCount += 1;
  // Re-arm this mode's one-end-per-start guard in trackGameEnd.
  endEmittedModes.delete(mode);
  endEmittedUnkeyedMpModes.delete(mode);
  // gameMode/engineMode defaults first so MP callers' explicit engineMode:'multiplayer'
  // + gameMode:'<resolved>' override them (nightly splits MP rounds by mode). The
  // canonical `mode` goes LAST so extras can never clobber it — matches trackGameEnd's
  // ordering and the mode-property contract test.
  trackGrowthEvent('game_started', {
    gameMode: mode,
    engineMode: mode,
    ...extras,
    mode,
  });
  trackSessionDepth(sessionGameCount);
  const spMode =
    typeof extras.sp_mode === 'string'
      ? extras.sp_mode
      : typeof extras.subMode === 'string'
        ? extras.subMode
        : undefined;
  markGameActive(mode, {
    sp_mode: spMode,
    words_found: typeof extras.words_found === 'number' ? extras.words_found : 0,
    landing_path: typeof extras.landing_path === 'string' ? extras.landing_path : undefined,
    gameCode: typeof extras.gameCode === 'string' && extras.gameCode ? extras.gameCode : undefined,
    isMultiplayer: extras.isMultiplayer === true ? true : undefined,
    daily_restored: typeof extras.daily_restored === 'boolean' ? extras.daily_restored : undefined,
  });
  // First-win-fast: start the clock on a brand-new player's first game so the
  // eventual `first_game_won` carries time_to_first_win_sec (target: <60s).
  stampFirstWinClockStart();
};

/**
 * Track game completion across any mode
 */
export const trackGameEnd = (
  mode: string,
  score: number,
  wordCount: number,
  completed: boolean,
  durationSec?: number,
  extras: Record<string, unknown> = {}
): void => {
  // One end per start. Callers re-report a finished game more often than you
  // would think: `useSaveDrillResult` emits on every call with no client guard,
  // and word-craft's `gameEndTrackedRef` is per component instance, so a remount
  // re-arms it. Production 90d, $host-filtered:
  //   brain-drill  79 starts / 123 completions (6.47 per session vs 3.95 starts)
  //   word-craft   34 starts / 121 completions (24.2 per session vs 4.86 starts)
  // Both modes DO call `trackGameStart`, so this was never a missing start — it
  // was a duplicated end, which also double-credited `total_games_played` and
  // `games_completed` person properties. Guarding here covers every mode instead
  // of leaving the next one to rediscover it (Class 3 in
  // `.claude/rules/60-recurring-pitfalls.md`).
  //
  // Deliberately keyed to "since the last start", not "ever": a drill session
  // legitimately plays ~4 games in a row, and a mode that never calls
  // `trackGameStart` still gets its first end through — silencing it would trade
  // a double-count for a silent undercount, which is the worse failure.
  const roundIdRaw = extras.roundId;
  const roundId =
    typeof roundIdRaw === "string" || typeof roundIdRaw === "number"
      ? String(roundIdRaw)
      : undefined;
  if (roundId) {
    if (endEmittedRoundIds.has(roundId)) return;
    endEmittedRoundIds.add(roundId);
    // Same round already completed via the unkeyed PlayerView path.
    if (endEmittedUnkeyedMpModes.has(mode)) {
      endEmittedUnkeyedMpModes.delete(mode);
      return;
    }
  } else if (endEmittedModes.has(mode)) {
    return;
  } else if (extras.isMultiplayer === true) {
    endEmittedUnkeyedMpModes.add(mode);
  }
  // Always mark the mode slot when we emit, so a later non-roundId caller for
  // the same start still collapses (HostView effect + Results without roundId).
  endEmittedModes.add(mode);

  // Read before clearing: seconds to the first word, for the admin game log.
  const timing = activeGameTiming();
  // Game lifecycle ended (either path) — clear active flag so a later pagehide
  // does not double-emit `game_abandoned`.
  markGameInactive();
  signalGameEnded();

  // Activation must land BEFORE game_completed on the same tick. Ordered
  // funnels (PostHog + Growth Radar) with first_game_played → game_completed
  // dropped ~94% of finishers when game_completed was timestamped first.
  if (completed) {
    markFirstGameActivation({
      won: extras.isWinner === true,
      score,
      wordCount,
      mode,
    });
  }

  // A hidden/pagehide abandon may already have gone out for this round (mobile
  // tabs backgrounded mid-game). If the player came back and finished, stamp
  // the completion so funnels can drop the earlier abandon instead of
  // double-counting churn.
  const resumedAfterHidden = completed ? consumeResumedAfterHidden() : false;

  trackGrowthEvent(completed ? 'game_completed' : 'game_abandoned', {
    ...timing,
    ...extras,
    ...(resumedAfterHidden ? { resumed_after_hidden: true } : {}),
    mode,
    gameMode: mode,
    score,
    wordCount,
    durationSec,
  });
  // results_inline signup CTA gate: only after a real game_completed.
  if (completed) {
    markGameCompletedSignal();
    void markHolidayPlayed();
    void noteHolidayGame(wordCount);
    // Once per fresh account. No-op when no signup armed it.
    const firstAccountGame = consumeAccountFirstGamePending();
    if (firstAccountGame) {
      trackGrowthEvent('account_first_game', {
        mode,
        signup_surface: firstAccountGame.surface,
      });
    }
  }

  // Lifetime person properties — enable cohort slicing in PostHog
  // (e.g. "players with ≥10 games" × "first_mode_played = adventure").
  if (completed) {
    incrementGamesCompletedCount();
    incrementGamesPlayed();
    setPostHogUserProps({
      total_games_played: readGamesCompletedCount(),
      last_played_at: new Date().toISOString(),
      last_mode: mode,
      last_score: score,
    });
    setPostHogUserPropsOnce({
      first_mode_played: mode,
      first_played_at: new Date().toISOString(),
    });

    // Daily retention streak: every completed game counts as "played today"
    // (D1 habit loop). Idempotent within a UTC day; emits streak_day_recorded
    // / streak_freeze_used / streak_broken / streak_milestone.
    trackRetentionPlay({ mode });

    // Award Play Games Services leaderboard score + achievements.
    // Fire-and-forget; the bridge is a no-op off Android and never throws.
    void awardGameEnd({
      mode,
      score,
      wordCount,
      isWinner: extras.isWinner === true,
      language: getCurrentLanguage() ?? undefined,
    });

    // Seed reviews: on a win, maybe surface the native Play review sheet.
    // Self-gated (win-threshold + throttle), native-Android-only, never throws.
    if (extras.isWinner === true) void maybeRequestReviewAfterWin();
  } else if (durationSec !== undefined && durationSec < 15) {
    // Rage-quit: abandoned a game within 15s — strong onboarding-friction signal.
    trackRageQuit({ mode, durationMs: durationSec * 1000, wordsFound: wordCount });
  }
};

/**
 * Track game end due to error/crash/disconnect.
 * Emits game_abandoned with error_reason recorded in metadata.
 * Intended for catastrophic client-side errors that terminate a session.
 *
 * @param mode - Game mode
 * @param errorReason - Human-readable error reason (e.g. 'connection_lost', 'crash_detected')
 * @param extras - Optional additional metadata (merged into event data)
 */
export const trackGameError = (
  mode: string,
  errorReason: string,
  extras: Record<string, unknown> = {}
): void => {
  trackGameEnd(mode, 0, 0, false, undefined, {
    ...extras,
    errorReason,
    error_reason: errorReason, // Alias for backend clarity
  });
};

/**
 * Track adventure level events
 */
export const trackAdventureLevel = (
  action: 'start' | 'pass' | 'fail' | 'quit',
  world: number,
  level: number,
  extras: Record<string, unknown> = {}
): void => {
  const eventMap = {
    start: 'adventure_level_start' as const,
    pass: 'adventure_level_pass' as const,
    fail: 'adventure_level_fail' as const,
    quit: 'adventure_quit' as const,
  };
  trackGrowthEvent(eventMap[action], { ...extras, world, level });
};

/**
 * Track mode selection from home screen
 */
export const trackModeSelected = (mode: string, fromScreen: string = 'home'): void => {
  trackGrowthEvent('mode_selected', {
    gameMode: mode,
    fromScreen,
    engineMode: engineModeFor(mode),
  });
};

/**
 * Track first use of a feature (deduplicated in localStorage)
 */
export const trackFeatureFirstUse = (feature: string): void => {
  if (typeof window === 'undefined') return;
  const key = `lexiclash_first_use_${feature}`;
  if (localStorage.getItem(key)) return;
  localStorage.setItem(key, '1');
  trackGrowthEvent('feature_first_use', { feature });
};

/**
 * Track daily puzzle engagement
 */
export const trackDailyPuzzle = (
  action: 'opened' | 'completed',
  puzzleType: string,
  extras: Record<string, unknown> = {}
): void => {
  trackGrowthEvent(
    action === 'opened' ? 'daily_puzzle_opened' : 'daily_puzzle_completed',
    { ...extras, puzzleType }
  );
};

/**
 * Track hint usage
 */
export const trackHintUsed = (mode: string, hintType: string = 'standard'): void => {
  trackGrowthEvent('hint_used', { gameMode: mode, hintType });
};

/**
 * Track UI language switches. Registers `locale` as a PostHog super prop so
 * all subsequent events auto-carry it — critical for per-locale cohorting.
 * Also writes last-touch + first-touch person props.
 */
/**
 * Rewarded-ad funnel: surface = which UI showed the CTA.
 * Fires when the button/modal is rendered for the user (before click).
 */
export const trackRewardedAdOffered = (
  surface: string,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('rewarded_ad_offered', { surface, ...extras });
};

/**
 * Rewarded-ad success: reward granted. `platform` is the ad network that served.
 */
export const trackRewardedAdWatched = (
  platform: string,
  reward: number,
  surface?: string,
): void => {
  trackGrowthEvent('rewarded_ad_watched', { platform, reward, surface });
};

/**
 * Rewarded-ad dismiss/error: no reward granted. `reason` classifies drop-off.
 */
export const trackRewardedAdDeclined = (
  reason: string,
  platform?: string,
  surface?: string,
): void => {
  trackGrowthEvent('rewarded_ad_declined', { reason, platform, surface });
};

/** Stages of the native rewarded-ad lifecycle (useAdMob.showRewarded). */
export type RewardedLifecycleStage =
  | 'prepare_start'
  | 'prepare_resolved'
  | 'show_called'
  | 'show_resolved'
  | 'rewarded'
  | 'dismissed'
  | 'failed_to_show'
  | 'failed_to_load'
  | 'prepare_timeout'
  | 'safety_timeout'
  | 'visibility_reconcile';

/**
 * Breadcrumb one stage of the native rewarded-ad lifecycle. Fires on every
 * transition so production traffic can pinpoint where a "stuck ad / no reward"
 * session stalls — e.g. reaches `rewarded` but never `dismissed` (the X tap
 * isn't tearing the ad down), or hits `safety_timeout` (nothing fired at all).
 */
export const trackRewardedLifecycle = (
  stage: RewardedLifecycleStage,
  surface: string,
): void => {
  trackGrowthEvent('rewarded_ad_lifecycle', { stage, surface });
};

/** Age-gate prompt funnel stages (AgeGatePromptWrapper). */
export type AgeGateStage = 'shown' | 'declared' | 'dismissed';

export const trackAgeGate = (stage: AgeGateStage): void => {
  trackGrowthEvent('age_gate', { stage });
};

/** Stages of the native interstitial-ad lifecycle (useAdMob.showInterstitial). */
export type InterstitialLifecycleStage =
  | 'eligible'        // passed the frequency/cap gate — an ad will be attempted
  | 'prepare_start'   // warm slot empty → cold-loading at show time
  | 'prepare_resolved'
  | 'no_fill'         // still not ready after (cold) prepare → skip show, slot preserved
  | 'show_called'     // AdMob.showInterstitial() invoked (native Activity about to front)
  | 'show_resolved'   // showInterstitial() promise resolved (the show call returned)
  | 'dismissed'       // Dismissed event — user closed the ad, Activity torn down
  | 'failed_to_show'
  | 'failed_to_load'
  | 'safety_timeout'  // no terminal event fired within the safety window
  | 'visibility_reconcile' // WebView came back but Dismissed never arrived
  | 'error';          // showInterstitial() threw

/**
 * Breadcrumb one stage of the native interstitial-ad lifecycle. Fires on every
 * transition so production traffic can pinpoint the "interstitials show blank
 * screens" report: e.g. reaching `show_called` then `dismissed` cleanly (so a
 * blank is the WebView failing to repaint after teardown), vs `no_fill` /
 * `failed_to_show` (the ad surface itself never filled), vs `safety_timeout`
 * (the native ad stalled and fired nothing). Mirrors trackRewardedLifecycle.
 */
export const trackInterstitialLifecycle = (
  stage: InterstitialLifecycleStage,
): void => {
  trackGrowthEvent('interstitial_ad_lifecycle', { stage });
};

/**
 * PLAY → onboarding hand-off request. Fires from PageClient.handleStartOnboarding
 * the moment a landing PLAY click reaches the handler — BEFORE OnboardingFlow
 * mounts (its chunk is lazy-loaded, so a gap here means the flow never rendered).
 * Splits the landing_cta_clicked → onboarding_started leak three ways:
 *   cta_clicked − open_requested = clicks that never reached the handler
 *     (native <a href> navigation fall-through — the mounted-gate signature);
 *   open_requested − onboarding_started = handler ran but the flow never
 *     mounted (lazy-chunk load failure, render crash, route guard);
 *   started − skipped/completed = the flow opened, then the user bailed.
 * Auto-open entries (?room= / ?next= / CrazyGames) bypass the PLAY CTA and do
 * NOT fire this — they never emit landing_cta_clicked, so including them would
 * corrupt the subtraction.
 */
export const trackOnboardingOpenRequested = (
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('onboarding_open_requested', extras);
};

/**
 * Onboarding funnel — fires once on mount of OnboardingFlow.
 * Paired with `onboarding_step_completed` to build FTUE funnel in PostHog.
 */
export const trackOnboardingStart = (extras: Record<string, unknown> = {}): void => {
  trackGrowthEvent('onboarding_started', extras);
};

/** Onboarding step completion — fires as the user advances through the FTUE. */
export const trackOnboardingStep = (
  step: OnboardingStep,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('onboarding_step_completed', { step, ...extras });
};

/**
 * Onboarding tutorial activation — fires on first word found per attempt.
 * `attemptNumber` preserves retry-loop signal (1 = first try; >1 = after score-reveal retry).
 */
export const trackOnboardingFirstWord = (
  word: string,
  attemptNumber: number,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('onboarding_first_word_found', { word, attemptNumber, ...extras });
};

/**
 * Onboarding completed — fires when the user reaches the mode-fork (FTUE
 * fully done). Caller passes `step_count` (how many steps fired) and
 * `duration_ms` so PostHog can render a completion-rate funnel + median
 * time-to-onboard. Pair with `onboarding_started` for the conversion
 * denominator.
 */
export const trackOnboardingCompleted = (
  extras: { step_count: number; duration_ms: number } & Record<string, unknown>,
): void => {
  trackGrowthEvent('onboarding_completed', extras);
};

/**
 * Onboarding skipped — fires when the user bails (closes/skips) before
 * reaching the mode-fork. `at_step` carries the last step they saw so we
 * can spot drop-off hotspots, `duration_ms` measures patience.
 */
export const trackOnboardingSkipped = (
  extras: { at_step: OnboardingStep | 'unknown'; duration_ms: number } & Record<string, unknown>,
): void => {
  trackGrowthEvent('onboarding_skipped', extras);
};

/**
 * Onboarding quick-play — fires when the user takes the FTUE fast lane that
 * lands them in an auto-started practice game with zero extra taps: the
 * one-screen quickStart PLAY, the "Skip → Play Now" escape on any FTUE step,
 * or style-step completion. `source` discriminates which entry fired it.
 * This is the D1-retention experiment metric — pair with the return_visit
 * funnel from t_cce75cc7.
 *
 * Does NOT fire when "Skip → Play Now" is used while a room invite is
 * pending — that exit lands in the room, not practice, and is tracked via
 * `trackInviteConsumed({ path: 'quick_play' })` instead.
 */
export const trackOnboardingQuickPlay = (
  extras: { source: 'quick_start' | 'ftue_skip' | 'style_complete' } & Record<string, unknown>,
): void => {
  trackGrowthEvent('onboarding_quick_play', extras);
};

export type FirstSessionDailyVariant = 'first_session' | 'daily_open' | 'already_played';

/**
 * First-session Daily pitch — shown on PracticeResults after the FTUE
 * auto-start game. Pair `first_session_daily_shown` → `_clicked` with
 * next-day `return_visit` to measure the D1 lift.
 */
export const trackFirstSessionDailyShown = (
  extras: { variant: FirstSessionDailyVariant } & Record<string, unknown>,
): void => {
  trackGrowthEvent('first_session_daily_shown', extras);
};

export const trackFirstSessionDailyClicked = (
  extras: { variant: FirstSessionDailyVariant } & Record<string, unknown>,
): void => {
  trackGrowthEvent('first_session_daily_clicked', extras);
};

/** Modal action discriminator for funnel analysis. */
export type ModalAction = 'shown' | 'dismissed' | 'confirmed';

/**
 * Track modal shown / dismissed / confirmed (quit-confirm, streak-broken, etc).
 * Single event + action discriminator → clean PostHog funnels.
 */
export const trackModalInteraction = (
  modalId: string,
  action: ModalAction,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('modal_interaction', { modalId, action, ...extras });
};

/**
 * Dead-time detected — fires once per round when user is idle past threshold.
 * Signal for engagement friction (stuck, distracted, or interface issue).
 */
export const trackDeadTime = (
  gameMode: string,
  thresholdMs: number,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('dead_time_detected', { gameMode, thresholdMs, ...extras });
};

/**
 * Landing-page CTA click. Used to diagnose the visitor → onboarding_started
 * gap (88 of 95 visitors drop pre-onboarding). `cta` is a stable id for the
 * surface (e.g. 'mode_card', 'hero_play'); extras carry disambiguators
 * (mode, variant) for breakdowns.
 */
export const trackLandingCtaClick = (
  cta: string,
  extras: Record<string, unknown> = {},
): void => {
  trackGrowthEvent('landing_cta_clicked', { ...extras, cta });
};

export const trackLanguageChanged = (from: string, to: string): void => {
  if (from === to) return;
  trackGrowthEvent('language_changed', { from, to });
  setPostHogSuperProps({ locale: to });
  setPostHogUserProps({ locale_last_used: to });
  setPostHogUserPropsOnce({ locale_first_used: to });
};

/**
 * Tier-position-panel exposure. Fires once per panel mount per session.
 * Powers the `tier-position-panel` experiment uplift analysis on /leaderboard.
 */
export const trackTierPositionViewed = (props: {
  tier_id: string;
  rank_in_tier: number;
  tier_population: number;
  percentile: number;
  season_id: number | null;
}): void => {
  try {
    posthog.capture('tier_position_viewed', props);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * Click on a peer row inside TierPositionPanel. Tracks whether the
 * social-comparison piece converts into /player/[id] visits.
 */
export const trackTierPeerClicked = (props: {
  tier_id: string;
  peer_rank_in_tier: number;
  was_above: boolean;
}): void => {
  try {
    posthog.capture('tier_peer_clicked', props);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * 50% / 90% progress milestone within current tier. Caller dedupes
 * per session (use a ref guard at the call site).
 */
export const trackTierProgressionMilestone = (props: {
  tier_id: string;
  milestone_pct: 50 | 90;
  score: number;
}): void => {
  try {
    posthog.capture('tier_progression_milestone', props);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * Highlight reel start — fires when the user opens the highlights generator.
 * `topEpicness` is the max epicness score of all clips in the buffer.
 * `clipCount` is how many clips are available to pick from.
 */
export const trackHighlightStart = (payload: {
  topEpicness: number;
  clipCount: number;
}): void => {
  try {
    posthog.capture('highlight_started', payload);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * Highlight reel skip — fires when the user skips a clip during playback.
 * `clipIndex` is the position in the reel (0-indexed).
 * `elapsedMs` is how long they watched before skipping.
 */
export const trackHighlightSkipped = (payload: {
  clipIndex: number;
  elapsedMs: number;
}): void => {
  try {
    posthog.capture('highlight_skipped', payload);
  } catch {
    // PostHog not initialized — silent
  }
};

/**
 * Highlight buffer overflow — fires when the clip buffer exceeds max capacity.
 * `eventsDropped` is how many clips were discarded to make room.
 */
export const trackHighlightBufferOverflow = (payload: {
  eventsDropped: number;
}): void => {
  try {
    posthog.capture('highlight_buffer_overflow', payload);
  } catch {
    // PostHog not initialized — silent
  }
};

const growthTracking = {
  trackGrowthEvent,
  trackShare,
  trackAchievement,
  trackStreakMilestone,
  trackGameCompletion,
  trackSignupFunnel,
  getGrowthMetricsSummary,
  generateReferralCode,
  getShareUrlWithTracking,
  getReferralSource,
  trackAnalyticsEvent,
  trackGuestJoin,
  trackGuestGameComplete,
  trackPageView,
  trackGameStart,
  trackGameEnd,
  trackAdventureLevel,
  trackModeSelected,
  trackFeatureFirstUse,
  trackDailyPuzzle,
  trackHintUsed,
  trackLandingCtaClick,
  trackLanguageChanged,
  trackOnboardingStart,
  trackOnboardingStep,
  trackOnboardingFirstWord,
  trackModalInteraction,
  trackDeadTime,
  trackRewardedAdOffered,
  trackRewardedAdWatched,
  trackRewardedAdDeclined,
};

// ── Invite onboarding events ──────────────────────────────────────────
// Funnel for first-time users who land via an MP-room invite link.

interface InviteLandedProps {
  roomCode: string;
  hasHostName: boolean;
  isFirstTimeUser: boolean;
}

export const trackInviteLanded = (props: InviteLandedProps): void => {
  try {
    posthog.capture('invite_landed', props);
  } catch { /* silent — posthog not initialised */ }
};

export const trackInviteTutorialStarted = (props: { roomCode: string }): void => {
  try {
    posthog.capture('invite_tutorial_started', props);
  } catch { /* silent */ }
};

interface InviteTutorialWordFoundProps {
  roomCode: string;
  word: string;
  secondsSinceStart: number;
}

export const trackInviteTutorialWordFound = (props: InviteTutorialWordFoundProps): void => {
  try {
    posthog.capture('invite_tutorial_word_found', props);
  } catch { /* silent */ }
};

interface InviteTutorialSkippedProps {
  roomCode: string;
  step: 'profile' | 'tutorial';
  secondsSinceLanded: number;
}

export const trackInviteTutorialSkipped = (props: InviteTutorialSkippedProps): void => {
  try {
    posthog.capture('invite_tutorial_skipped', props);
  } catch { /* silent */ }
};

interface InviteConsumedProps {
  roomCode: string;
  path: 'tutorial' | 'skip' | 'direct' | 'quick_play';
  totalSeconds: number;
}

export const trackInviteConsumed = (props: InviteConsumedProps): void => {
  try {
    posthog.capture('invite_consumed', props);
  } catch { /* silent */ }
};

// Counterpart to `invite_landed`: the invited room was gone by the time the
// auto-join fired (expired / host left / never existed). Pairs with the
// "room is no longer available" toast so the dead-invite rate is visible on
// the growth dashboards, not just the successful-landing rate.
export const trackInviteRoomDead = (props: { roomCode: string }): void => {
  try {
    posthog.capture('invite_room_dead', props);
  } catch { /* silent — posthog not initialised */ }
};

// Fires when a returning user's client-side redirect to /multiplayer fires.
// Fills the funnel gap between invite_landed and invite_consumed for returning
// users (new users fire invite_consumed via useInviteOnboardingMode instead).
interface InviteRedirectFiredProps {
  roomCode: string;
  variant: string; // exp-invite-arrival-clarity-v1 variant
}

export const trackInviteRedirectFired = (props: InviteRedirectFiredProps): void => {
  try {
    posthog.capture('invite_redirect_fired', props);
  } catch { /* silent */ }
};

interface PracticePendingBannerProps {
  roomCode: string;
  secondsOnPracticeHub: number;
}

export const trackPracticePendingBannerClicked = (props: PracticePendingBannerProps): void => {
  try {
    posthog.capture('practice_pending_banner_clicked', props);
  } catch { /* silent */ }
};

export default growthTracking;
