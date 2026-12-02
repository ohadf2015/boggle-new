/**
 * MCP Apps view (SEP-1865, `ui://` resource) for today's daily challenge.
 *
 * A self-contained HTML card the host renders in a sandboxed iframe. It is built
 * at read time with today's data, so it needs no tool-result plumbing; the small
 * script only does the MCP Apps handshake (`ui/initialize`), reports its height
 * and asks the host to open the play link (`ui/open-link`), since a sandboxed
 * frame may not navigate by itself.
 */

import type { DailyChallengeInfo } from './lexiclashTools';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);

const BRIDGE_SCRIPT = `
(function () {
  var id = 0;
  function send(msg) { if (window.parent !== window) window.parent.postMessage(msg, '*'); }
  function request(method, params) { id += 1; send({ jsonrpc: '2.0', id: id, method: method, params: params }); }
  function notify(method, params) { send({ jsonrpc: '2.0', method: method, params: params }); }
  function size() { notify('ui/notifications/size-changed', { height: document.documentElement.scrollHeight }); }
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (d && d.jsonrpc === '2.0' && d.id === 1 && d.result) { notify('ui/notifications/initialized', {}); size(); }
  });
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[data-open]') : null;
    if (!a || window.parent === window) return;
    e.preventDefault();
    request('ui/open-link', { url: a.href });
  });
  request('ui/initialize', {
    appInfo: { name: 'lexiclash-daily-card', version: '1.0.0' },
    appCapabilities: {},
    protocolVersion: '2026-01-26'
  });
})();
`;

export function renderDailyCardHtml(info: DailyChallengeInfo): string {
  const modes = info.modes
    .map(
      (m) =>
        `<li><a data-open href="${escapeHtml(m.url)}" target="_blank" rel="noopener">${escapeHtml(m.name)}</a>${
          m.optional ? ' <span class="tag">bonus</span>' : ''
        }</li>`,
    )
    .join('');
  const w = info.wordOfTheDay;
  return `<!doctype html>
<html lang="${escapeHtml(info.locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LexiClash daily challenge ${escapeHtml(info.date)}</title>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; background: #14163a; color: #fff; }
  .card { margin: 12px; padding: 16px; border: 3px solid #000; box-shadow: 4px 4px 0 #000; background: #1f2260; border-radius: 10px; }
  h1 { margin: 0 0 4px; font-size: 20px; }
  .meta { color: #c7c9ff; font-size: 13px; margin: 0 0 12px; }
  ul { list-style: none; padding: 0; margin: 0 0 12px; display: flex; flex-wrap: wrap; gap: 8px; }
  a { display: inline-block; padding: 8px 12px; background: #c6ff3d; color: #14163a; font-weight: 700; text-decoration: none; border: 2px solid #000; border-radius: 8px; }
  .tag { font-size: 11px; color: #ffd1f0; }
  .word { border-top: 2px dashed #3a3e8f; padding-top: 10px; font-size: 14px; }
  .word strong { font-size: 16px; }
</style>
</head>
<body>
<div class="card">
  <h1>LexiClash daily #${info.puzzleNumber}</h1>
  <p class="meta">${escapeHtml(info.date)} (UTC) · resets in ${Math.ceil(info.resetsInSeconds / 3600)} h</p>
  <ul>${modes}</ul>
  <div class="word"><strong>${escapeHtml(w.word)}</strong> <em>${escapeHtml(w.partOfSpeech)}</em> — ${escapeHtml(w.definition)}</div>
</div>
<script>${BRIDGE_SCRIPT}</script>
</body>
</html>`;
}
