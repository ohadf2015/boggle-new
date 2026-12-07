---
paths:
  - "fe-next/app/**"
  - "fe-next/next.config.mjs"
  - "fe-next/lib/seo/**"
  - "fe-next/proxy.ts"
---

# Pitfalls: Next routes and the Express gate

## Class 4 — Silent failure (no-op that emits nothing)

- [ ] **A new `next.config` rewrite or root path never reaches Next in prod unless the Express pre-Next gate passes it.** `lib/seo/nextHandleGate.ts` 404s unknown root segments before Next's rewrites run, and no unit test, `tsc` or `next build` sees that. A first-party analytics proxy at `/ingest` shipped green and dropped every browser event until the gate passed it. It must also be excluded from `next.config`'s permanent `/:path → /en/:path` catch-all redirects, which run before rewrites (a cached 308 outlives the fix, so a burned path gets a new name). `__tests__/config/posthogProxy.test.ts` shows how to pin every layer. After deploy, `curl` the new path on prod.
