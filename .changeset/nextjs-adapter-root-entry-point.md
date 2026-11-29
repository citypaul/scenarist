---
"@scenarist/nextjs-adapter": patch
---

Add the missing root entry point (`@scenarist/nextjs-adapter`) re-exporting shared Scenarist and logger types. Importing types such as `ScenaristScenario` and `ScenaristScenarios` from `@scenarist/nextjs-adapter` now compiles with TypeScript (`bundler` and `nodenext`) and resolves cleanly in Node.js without pulling Next.js types or runtime code into production bundles.
