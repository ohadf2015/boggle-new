/** Teacher Pro offer surfaces the cookie-free server twins accept (`source` on every event). */
export const PRO_OFFER_PLACEMENTS: ReadonlySet<string> = new Set([
  'class_created',
  'classroom_results',
  'access_success',
  'dashboard',
  'analytics_week_insight',
  'results_hardest_words',
  'home_class_insight',
  // "See this class's report" on the classroom round-results screen (button + its Pro teaser).
  'class_report_button',
  // "N students tried to join after your game ended" on the teacher's HQ (EndedCodeTriesNotice).
  'late_join_notice',
  // Locked "Export class report (PDF)" on the classroom round-results screen (ReportPdfExportButton).
  'results_report_pdf',
  // Teacher Home card for a live or ended free access trial.
  'trial_ending_card',
  // The trial-ending emails (t-3 / t-0 / t+3): the upgrade link opens checkout on arrival.
  'trial_reminder_email',
  // Day-2 value email after a teacher's first class: the trial or upgrade button
  // opens checkout on arrival, once they are signed in.
  'day2_value_email',
  // Class page header: the screen an engaged teacher actually sits on, not the live projector.
  'classroom_page',
  // Classes tab at the free class cap. The meter link lands here; checkout must ask for a trial.
  'class_cap_meter',
  // Locked-boss preview sheet in the lobby boss picker.
  'boss_preview',
  // Teacher's own results after a free boss try round.
  'boss_try_result',
  // "Make a list with AI" after a free teacher's monthly AI lists are used.
  'ai_list_limit',
  // Locked whole-class option on the printable certificates sheet (a teacher-only page).
  'certificates_full_class',
  // Slim "keep Pro" strip on the host results after a real class game, inside the free window.
  'post_game_keep_pro',
  // The card that takes GO LIVE's place once the free plan's monthly class games are used.
  'live_game_limit_card',
]);
