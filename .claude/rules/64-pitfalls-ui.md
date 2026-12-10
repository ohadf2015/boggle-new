---
paths:
  - "fe-next/components/**"
  - "fe-next/app/**/*.tsx"
  - "fe-next/translations/**"
  - "fe-next/hooks/**"
---

# Pitfalls: UI, i18n, mobile web

## Class 4 — Silent failure (no-op that emits nothing)

- [ ] **`t(key, fallback)` renders the English fallback when a key is missing**, so a new string looks done in English and ships untranslated everywhere else (a paywall meter once reached every locale in English, and RTL flipped its "50 / 6"). Add new keys to all six locales in the same change; `components/education/__tests__/eduTranslationKeysResolve.guard.test.ts` enforces it for the teacher module.
- [ ] **`t()` never picks a plural form.** `key_one`/`key_other` only resolve through `t(pluralKeyOf(base, count, language), { count })` (or `pluralKey({...})`); `t('base', { count })` prints "1 students" or the raw key. Russian also needs `_few`. `lib/i18n/__tests__/pluralKeyOfForms.guard.test.ts` checks every `pluralKeyOf` base in all six locales.
- [ ] **An event fired from a component's unmount cleanup can only see props it was actually rendered with.** A loading gate that a parent swaps out the moment loading ends never renders the "ready" state, so a cleanup that checks "was ready" never fires (a Blast load-time event had zero events ever). Its test passed by re-rendering the gate as ready before unmount, a state the parent never produces. Emit transition events from the component that stays mounted, and test with the parent's real sequence.

## Class 5 (visual) — Mobile-web flash from native-only gates & entrance opacity tweens

**Smell:** an effect gated on `isNativeApp()` runs unguarded on mobile **web**; or an entrance `opacity 0→1` tween promotes a GPU layer that flashes on the Chromium mobile renderer; or a lazy-mounted fullscreen surface uses `bg-neo-cream dark:bg-neo-navy` and the dark class resolves late (cream FOUC).

**Incidents (≥4):** MP results white-flash, fanfare cream FOUC, MP music 3-phase flash, exit black-backdrop (dead `z-101` class).

- [ ] Gating a heavy/animated effect on `isNativeApp()`? Mobile web needs the same gate — use `!isNativeApp() && !isMobileViewport()` or `prefersStaticFullscreenOverlay()`.
- [ ] **Dark-only** surfaces (game overlays, fanfare, fullscreen results) → hardcode `bg-neo-navy`. Do NOT use `bg-neo-cream dark:bg-neo-navy` there — that pair is correct ONLY for genuinely theme-responsive surfaces (it flashes cream before the dark class resolves on lazy mounts).
- [ ] **Bottom reservations need a real owner on screen:** `--bottom-nav-height` defaults to 64px even on pages with no nav. A body `padding-bottom` keyed on a class that outlived its banner/nav (or on the cookie sheet) shrinks an `h-dvh` shell in the flex-column body and leaves a blank band under the tab bar. Gate on the nav/banner class, and clear the class when the owner leaves.
- [ ] **`flex-1` + `min-h-full` on a page grid inside a scrolling flex column** cancels the item's automatic content minimum, so on a phone the whole grid is squeezed to one viewport and its rows overlap. Use `flex-[1_0_auto]` (fill, never shrink below content).
- [ ] **A closed `<details>` still mounts its children**: anything inside that fires a "viewed" event or fetches on mount now runs for content nobody opened. Mount the body on first `toggle` open.
- [ ] **Height-fitted panels under CSS `zoom`:** the classroom lobby scales by `zoom` on TV walls (`TV_STAGE_ZOOM_CLASS`), but `@media (max-height)` still reads the unzoomed viewport, so a panel tuned by media queries overflows and clips its button at 1920×1080. Fit by the panel's own height: `[container-type:size]` on a `min-h-0 flex-1` region plus `[@container(max-height:…)]` variants, with the action kept outside that region.
- [ ] Entrance opacity tweens on large/fullscreen layers on mobile: prefer a static appear (no `opacity-0` start) over a tween, or keep the tween bounded to a small element.
- [ ] **Late content in a centred stage, or a surface sized by `--cookie-consent-height`, is a layout shift.** A `my-auto`/`justify-center` stage re-centres when a panel that resolves later (returning-student prompt, success panel) swaps in; reserve the tallest step's height and top-align inside. The cookie bar mounts late (after a game, a second page or 30s), so a root that stops at that var shrinks then and everything in it moves; lift bottom chrome with a transform (transforms never count toward CLS) and keep the root full height. `JoinFlow.stageAnchor.test.tsx` and `cookieClearance.guard.test.ts` pin both.
- [ ] **An image that is the LCP must start downloading before the client data it waits on.** A `next/image` without `preload` is `loading="lazy"`, so its request waits for layout, even above the fold. Art that mounts only after auth/data reads (student map, dashboards) gets a server-side `ReactDOM.preload(src, { as: 'image', imageSrcSet, imageSizes, media })` built from the same `getImageProps` args the component uses. Never a `<link rel="preload">` element in the page body: hydration drops it, Chrome aborts the in-flight download, and the image is fetched twice. Prove it in a prod build: one request for the image, and no "preloaded but not used" warning.
