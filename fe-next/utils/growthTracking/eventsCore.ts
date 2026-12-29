export type CoreGrowthEvent =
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
  // Quick Play round funnel (components/quick-play/useRoundFunnel.ts). The raw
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
  // MP session counter. Distinct from `game_completed` so it never
  // pollutes the game-log lifecycle query (see recordMpGame).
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
  // Quick Play results: today's daily plan card and its next-game button.
  //   props { next: DailyModeId, required_done, streak?, mode }.
  | 'quick_today_plan_shown'
  | 'quick_today_plan_clicked'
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
  | 'daily_beta_selected'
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
  | 'auth_link_recovery_shown'
  // An emailed link landed on our page, then the person tapped Continue. A gap between them is mail scanners.
  | 'auth_email_link_opened'
  | 'auth_email_link_continued'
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
  // Teacher Pro boss taste: locked-boss preview sheet and the free-try result card.
  | 'boss_preview_opened'
  | 'boss_try_result_shown'
  // "Make a list with AI" in the teacher list editor
  | 'ai_list_generate_clicked'
  | 'ai_list_generated'
  | 'ai_list_limit_shown'
  // Printable class certificates sheet (teacher-only page). Props: { surface, mode, students | set, count }.
  | 'certificates_opened'
  | 'certificates_printed'
  | 'certificates_pro_locked_shown';
