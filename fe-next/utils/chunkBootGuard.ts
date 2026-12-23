/**
 * Pre-hydration stale-chunk guard.
 *
 * ChunkErrorRecovery (components/ChunkErrorRecovery.tsx) catches chunk load
 * failures only AFTER React hydrates — it registers its listeners in a
 * useEffect. If the failure happens at boot (the page's own app chunk 404s
 * because the HTML came from a stale cached document or a mixed rolling
 * deploy), React never mounts, no listener ever exists, and the visitor is
 * left on a blank page with a bare "Loading chunk N failed" in the console
 * (growth-radar #2700/#1870: "Loading chunk 14850 failed" on /es and
 * /en/multiplayer; t_f6783906 chunk 2703 still hot after #893/#935).
 *
 * This script runs synchronously in <head>, before any app chunk loads. It
 * watches (capture phase — resource error events do not bubble) for failed
 * <script>/<link> loads under /_next/static/ and for "Loading chunk" errors,
 * and hard-navigates ONCE per page load with a cache-busting query param so
 * the browser cannot re-serve the previous HTML from the offline-shell SWR
 * window (bare location.reload() was the remaining hole after #893). The
 * guard flag lives in sessionStorage so a genuinely offline client cannot
 * reload-loop: the second failed load sees the flag and stops.
 * UR 2026-10-06 P1 (t_74b37219): do NOT clear the flag on `load`. Clearing
 * re-armed infinite reload loops when a chunk failed *after* load (common on
 * SEO `/words/*` crawls): load→clear→chunk error→reload→… forever. Keep the
 * one-reload-per-session backstop for the whole tab session. Also keep an
 * in-memory `mem` flag so sessionStorage-unavailable clients (some bots)
 * still stop after one attempt.
 * Follow-up: `mem` (and the storage shim's in-memory sessionStorage) reset on
 * every navigation, so a storage-less client could still loop across
 * reloads. Also stamp a marker into `window.name`, which survives same-tab
 * navigations, so the one-reload backstop holds across the hard navigation.
 *
 * Static literal, inlined into a <script> tag in the locale layout — no user
 * input, must stay dependency-free (runs before the app bundle loads). Placed
 * AFTER the storage shim so sessionStorage is always safe to touch.
 *
 * Crawlers (bot/, crawler, spider UAs; regex kept in step with CRAWLER_UA_PATTERN in
 * lib/deploy/staleDeployReload.ts) never navigate: Googlebot's renderer took
 * this reload and Google read it as a JS redirect (2026-11-04 index drop).
 *
 * Once ChunkErrorRecovery has mounted it owns every later failure (it holds back the reload on live game
 * pages), so this listener only acts while the page boots.
 */
import { CHUNK_RECOVERY_READY_FLAG } from '@/lib/deploy/staleDeployReload';

export const CHUNK_BOOT_GUARD_SCRIPT = `(function(){var KEY='lc_chunk_boot_reload';var PARAM='_lc_chunk';var NM='__lc_cbr1';var mem=false;function nameHas(){try{return String(window.name||'').indexOf(NM)!==-1}catch(e){return false}}function has(){if(mem)return true;if(nameHas())return true;try{return sessionStorage.getItem(KEY)==='1'}catch(e){return false}}function mark(){mem=true;try{if(!nameHas())window.name=String(window.name||'')+NM}catch(e){}try{sessionStorage.setItem(KEY,'1')}catch(e){}}function isBot(){try{return /bot[/]|crawler|spider|slurp|google-inspectiontool/i.test((window.navigator&&window.navigator.userAgent)||'')}catch(e){return false}}function navigateOnce(){if(window.${CHUNK_RECOVERY_READY_FLAG})return;if(isBot())return;if(has())return;mark();try{var u=new URL(window.location.href);u.searchParams.set(PARAM,String(Date.now()));var l=window.__lcEmailLink;if(l){u.searchParams.set('token_hash',l.tokenHash);u.searchParams.set('type',l.type)}window.location.replace(u.toString())}catch(e){window.location.reload()}}window.addEventListener('error',function(e){var t=e&&e.target;if(t&&(t.tagName==='SCRIPT'||t.tagName==='LINK')){var src=t.src||t.href||'';if(src.indexOf('/_next/static/')!==-1)navigateOnce();return}var m=(e&&e.message)||'';if(/loading (css )?chunk|dynamically imported module/i.test(m))navigateOnce()},true)})();`;
