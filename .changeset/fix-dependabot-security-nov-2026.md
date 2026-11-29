---
"@scenarist/core": patch
"@scenarist/express-adapter": patch
"@scenarist/nextjs-adapter": patch
"@scenarist/playwright-helpers": patch
---

Raise the minimum `zod` version to `^4.6.7` to remediate GHSA-mrhx-c7xc-m3w5 (memory exhaustion when validating oversized constrained collections).
