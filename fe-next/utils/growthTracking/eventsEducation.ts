export type EducationGrowthEvent =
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
  // Host lobby: the picked board game can't hold most of the list (components/education/lobby/LobbyBoardFitNote.tsx).
  | 'lobby_board_fit_viewed'
  | 'lobby_board_fit_completed'
  // Same class, same time (lib/education/repeatClassTelemetry.ts): Home nudge shown/clicked, email/home link landed.
  | 'repeat_class_nudge_shown'
  | 'repeat_class_nudge_clicked'
  | 'repeat_class_opened'
  // Send me my class link (lib/education/classLinkTelemetry.ts): card shown/tapped, send result, email link landed.
  | 'class_link_nudge_shown'
  | 'class_link_send_clicked'
  | 'class_link_send_result'
  | 'class_link_opened'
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
  // Teacher Home supply links (affiliate). Props: { item, locale }.
  | 'teacher_supply_click'
  // Google Classroom arrivals on the game side: the classroom offer sheet.
  // Bare names captured in lib/education/classroomPromoTelemetry; NOT in CANONICAL_DUAL_EMIT.
  | 'edu_classroom_promo_shown'
  | 'edu_classroom_promo_tapped'
  // The signed-out class game screen: a teacher start or a class code.
  // Props: { from_page: string | null, lead: 'teacher' | 'code' }, plus { valid } on the code.
  | 'class_game_choice_viewed'
  | 'class_game_teacher_start_clicked'
  | 'class_game_code_submitted'
  // The teaser a teacher sees before the card trial (components/teacher/teaser).
  // Props: { lapsed } on viewed; { language, wordCount, won } on round_completed.
  | 'teacher_teaser_viewed'
  | 'teacher_teaser_round_started'
  | 'teacher_teaser_round_completed'
  // The trial page the day-before email opens. Props: { state } on viewed.
  | 'teacher_trial_page_viewed'
  | 'teacher_trial_cancel_completed'
  | 'teacher_trial_feedback_completed'
  // Exam trainer (admin-only). Never the score or the prediction, only that it happened.
  // Props: { exam } on viewed and reported, { exam, kind, correct, total } on completed,
  // { exam, answered, correct } on practice.
  | 'exam_viewed'
  | 'exam_completed'
  | 'exam_practice_completed'
  | 'exam_official_score_reported';
