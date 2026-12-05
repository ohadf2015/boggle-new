# Every feature ships measured

A new feature, game or mode is not done until all three are true, in the same PR:

1. **Events.** Every play path calls `trackGameStart` / `trackGameEnd` (guests, solo, pass-and-play,
   big-screen party: the host screen counts the round). Other features send a `<thing>_viewed` and
   an `<thing>_completed` event through `trackGrowthEvent`.
2. **Growth Radar.** The events reach `window.gr` (`utils/growthRadarMirror.ts`) and a conversion
   goal counts them (`get_conversion_setup`, then `set_conversions` with the whole goal list).
   A finished game is a partial conversion: `kind: engagement` with a low `weight`. Sign-up stays
   primary; money and teacher goals weigh more.
3. **Admin.** The admin overview shows how many times it was used and by how many people, guests
   included, with admin and test accounts left out. A failed lookup shows an error, never zero.

A new game mode whose name starts with `holiday-` appears in the holiday section by itself
(`admin_holiday_stats`).
