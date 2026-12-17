# @scenarist/express-adapter

## 0.5.4

### Patch Changes

- [#626](https://github.com/citypaul/scenarist/pull/626) [`e576846`](https://github.com/citypaul/scenarist/commit/e5768464ed995d8c1169e52bb671417dd5867504) Thanks [@citypaul](https://github.com/citypaul)! - Security maintenance release following full remediation of open Dependabot and CodeQL code-scanning alerts across the workspace and example/demo apps, plus migration to a zero-dependency pnpm-based license checker.
- Updated dependencies [[`e576846`](https://github.com/citypaul/scenarist/commit/e5768464ed995d8c1169e52bb671417dd5867504)]:
  - @scenarist/core@0.5.4
  - @scenarist/msw-adapter@0.5.4

## 0.5.3

### Patch Changes

- Updated dependencies []:
  - @scenarist/core@0.5.3
  - @scenarist/msw-adapter@0.5.3

## 0.5.2

### Patch Changes

- [#606](https://github.com/citypaul/scenarist/pull/606) [`f9dd2e3`](https://github.com/citypaul/scenarist/commit/f9dd2e364cd3febc49880a856a1fe60d0dbd7942) Thanks [@citypaul](https://github.com/citypaul)! - Raise the minimum `zod` version to `^4.6.7` to remediate GHSA-mrhx-c7xc-m3w5 (memory exhaustion when validating oversized constrained collections).
- Updated dependencies [[`f9dd2e3`](https://github.com/citypaul/scenarist/commit/f9dd2e364cd3febc49880a856a1fe60d0dbd7942), [`3f82bd2`](https://github.com/citypaul/scenarist/commit/3f82bd2c1804e9742707b5fecba1f8185b895fa1)]:
  - @scenarist/core@0.5.2
  - @scenarist/msw-adapter@0.5.2

## 0.5.1

### Patch Changes

- Updated dependencies []:
  - @scenarist/core@0.5.1
  - @scenarist/msw-adapter@0.5.1

## 0.5.0

### Minor Changes

- [#556](https://github.com/citypaul/scenarist/pull/556) [`2b5ee8e`](https://github.com/citypaul/scenarist/commit/2b5ee8eff7fd043ca26b16d0761bfd6813a7f42a) Thanks [@citypaul](https://github.com/citypaul)! - `enabled` is now honoured. `createScenarist({ enabled: false })` returns `undefined` from the Express, Next.js App Router and Next.js Pages Router adapters: no scenario endpoints, no middleware and no request interception. The adapters' `createScenarist()` return types now include `undefined`, so guard with `if (scenarist)` or `scenarist?.`.

  **Check your `enabled` expression.** Previously `enabled` was ignored, so Scenarist ran even when it evaluated to `false`.

  - **Next.js:** `enabled: process.env.NODE_ENV === "test"` now disables Scenarist. Next.js replaces `process.env.NODE_ENV` in your code with `'development'` under `next dev` and `'production'` under `next build`, even when you start it with `NODE_ENV=test`. Use `enabled: true`; production builds are still excluded because they resolve the `production` export condition.
  - **Express:** `enabled: process.env.NODE_ENV === "test"` works when the process serving your tests runs with `NODE_ENV=test` (Vitest and Jest set it). If Playwright starts your server, set it in `webServer.env`.

  A Pages Router API route that does `export default scenarist?.createScenarioEndpoint()` needs a fallback handler to satisfy Next.js route types.

- [#556](https://github.com/citypaul/scenarist/pull/556) [`2b5ee8e`](https://github.com/citypaul/scenarist/commit/2b5ee8eff7fd043ca26b16d0761bfd6813a7f42a) Thanks [@citypaul](https://github.com/citypaul)! - `errorBehaviors` and `logger` now reach request handling. Previously the Express and Next.js adapters dropped them, so `onNoMockFound`, `onSequenceExhausted` and `onMissingTestId` had no effect and `warn` never logged.

  - All three behaviors now default to `'ignore'`, which keeps today's runtime behavior: `strictMode` alone decides unmatched requests (pass through, or `501` when `strictMode: true`).
  - **The documented default changes from `'throw'` to `'ignore'`.** The `'throw'` default never took effect, and wiring it in as-is would have made every unmatched request return `500`, including in-process calls to your own app (for example with supertest). If you set only some behaviors, for example `errorBehaviors: { onNoMockFound: 'warn' }`, the ones you leave out are now `'ignore'`, not `'throw'`. Set them explicitly if you want `'throw'`.
  - `'throw'` responds `500` with a JSON body carrying the error `code` and `message`. `'warn'` logs through the configured `logger`, then defers to `strictMode`.
  - When several Scenarist instances share the MSW server, a `'throw'` from one instance is used only if no other instance has a mock for the request.
  - `onMissingTestId` applies only when no test ID resolves. Adapters still fall back to `defaultTestId`; set `defaultTestId: ''` to make a missing `x-scenarist-test-id` header an error.

### Patch Changes

- [#556](https://github.com/citypaul/scenarist/pull/556) [`2b5ee8e`](https://github.com/citypaul/scenarist/commit/2b5ee8eff7fd043ca26b16d0761bfd6813a7f42a) Thanks [@citypaul](https://github.com/citypaul)! - Restore the Express runtime production guard. `createScenarist()` returns `undefined` when `NODE_ENV` is `production`, even with `enabled: true`. This keeps `/__scenario__` endpoints out of unbundled Express apps started with `NODE_ENV=production node server.js`, where Node.js does not apply the `production` export condition. Use `node --conditions=production` to also avoid loading Scenarist and MSW code.
- Updated dependencies [[`2b5ee8e`](https://github.com/citypaul/scenarist/commit/2b5ee8eff7fd043ca26b16d0761bfd6813a7f42a), [`2b5ee8e`](https://github.com/citypaul/scenarist/commit/2b5ee8eff7fd043ca26b16d0761bfd6813a7f42a)]:
  - @scenarist/core@0.5.0
  - @scenarist/msw-adapter@0.5.0

## 0.4.15

### Patch Changes

- [#533](https://github.com/citypaul/scenarist/pull/533) [`d254d47`](https://github.com/citypaul/scenarist/commit/d254d4758ae505505faf59995128533329cb56be) Thanks [@citypaul](https://github.com/citypaul)! - Raise the minimum `zod` version to 4.6.5 as part of remediating the September 2026 Dependabot and code-scanning findings. The published type declarations now reference `z.ZodInstanceOf`, which zod added in 4.6.0.
- Updated dependencies [[`d254d47`](https://github.com/citypaul/scenarist/commit/d254d4758ae505505faf59995128533329cb56be)]:
  - @scenarist/core@0.4.15
  - @scenarist/msw-adapter@0.4.15

## 0.4.14

### Patch Changes

- [#527](https://github.com/citypaul/scenarist/pull/527) [`c87e0c1`](https://github.com/citypaul/scenarist/commit/c87e0c14402d490848a9bf64256f10cfee04afa5) Thanks [@citypaul](https://github.com/citypaul)! - Remediate Dependabot security findings with available patched versions and keep overlapping Express and Next.js adapters compatible with the upgraded MSW interceptor stack. The extract-zip advisory (GHSA-jmr9-qjv8-65gv) remains unresolved because upstream provides no patched version.

- Updated dependencies [[`c87e0c1`](https://github.com/citypaul/scenarist/commit/c87e0c14402d490848a9bf64256f10cfee04afa5)]:
  - @scenarist/core@0.4.14
  - @scenarist/msw-adapter@0.4.14

## 0.4.13

### Patch Changes

- Updated dependencies [[`6ad7746`](https://github.com/citypaul/scenarist/commit/6ad7746829796ee3d9f4f60acecf564d06cf13ab), [`5b6d6b8`](https://github.com/citypaul/scenarist/commit/5b6d6b8820e40b23bde019ab69a947d84abd6704)]:
  - @scenarist/core@0.4.13
  - @scenarist/msw-adapter@0.4.13

## 0.4.12

### Patch Changes

- [#516](https://github.com/citypaul/scenarist/pull/516) [`1bca0b2`](https://github.com/citypaul/scenarist/commit/1bca0b24b04f58884e79666a1ba0563c5a0e6c9e) Thanks [@citypaul](https://github.com/citypaul)! - Harden release workflows to avoid unpinned npm command usage in Scorecard scans.

- Updated dependencies [[`1bca0b2`](https://github.com/citypaul/scenarist/commit/1bca0b24b04f58884e79666a1ba0563c5a0e6c9e)]:
  - @scenarist/core@0.4.12
  - @scenarist/msw-adapter@0.4.12

## 0.4.11

### Patch Changes

- [#495](https://github.com/citypaul/scenarist/pull/495) [`10719c8`](https://github.com/citypaul/scenarist/commit/10719c8441b55202d7efd9cba167c2d6f585cea6) Thanks [@citypaul](https://github.com/citypaul)! - Fix 15 Dependabot security vulnerabilities in transitive dependencies

- [#501](https://github.com/citypaul/scenarist/pull/501) [`d50b986`](https://github.com/citypaul/scenarist/commit/d50b9860de5f3abeae4710ac953d3a1f13c883a1) Thanks [@citypaul](https://github.com/citypaul)! - Fix flatted and minimatch security vulnerabilities in transitive dependencies

- [#498](https://github.com/citypaul/scenarist/pull/498) [`2815307`](https://github.com/citypaul/scenarist/commit/2815307eefcfba060da3b91c600a505faa619a6b) Thanks [@citypaul](https://github.com/citypaul)! - Fix undici, tar, and svgo security vulnerabilities in transitive dependencies

- Updated dependencies [[`9f375c9`](https://github.com/citypaul/scenarist/commit/9f375c9c2fb7cc135a794a8346e6c49f29a36646), [`10719c8`](https://github.com/citypaul/scenarist/commit/10719c8441b55202d7efd9cba167c2d6f585cea6), [`d50b986`](https://github.com/citypaul/scenarist/commit/d50b9860de5f3abeae4710ac953d3a1f13c883a1), [`2815307`](https://github.com/citypaul/scenarist/commit/2815307eefcfba060da3b91c600a505faa619a6b)]:
  - @scenarist/core@0.4.11
  - @scenarist/msw-adapter@0.4.11

## 0.4.10

### Patch Changes

- [#471](https://github.com/citypaul/scenarist/pull/471) [`686945f`](https://github.com/citypaul/scenarist/commit/686945f4b1184f657500b832f92f981b73e07556) Thanks [@citypaul](https://github.com/citypaul)! - Fix security vulnerabilities in transitive dependencies

- Updated dependencies [[`686945f`](https://github.com/citypaul/scenarist/commit/686945f4b1184f657500b832f92f981b73e07556)]:
  - @scenarist/core@0.4.10
  - @scenarist/msw-adapter@0.4.10

## 0.4.9

### Patch Changes

- Updated dependencies [[`ccb2b84`](https://github.com/citypaul/scenarist/commit/ccb2b84175b73fbe8f287896c468ff992ece89ba)]:
  - @scenarist/core@0.4.9
  - @scenarist/msw-adapter@0.4.9

## 0.4.8

### Patch Changes

- Updated dependencies [[`c32cad9`](https://github.com/citypaul/scenarist/commit/c32cad9a47ac2809d315af637d1ec987432cceed), [`dc12e3e`](https://github.com/citypaul/scenarist/commit/dc12e3edb8695a6c3babfaaa0cbe40f6b7ed3dcc)]:
  - @scenarist/core@0.4.8
  - @scenarist/msw-adapter@0.4.8

## 0.4.7

### Patch Changes

- Updated dependencies [[`ec873c5`](https://github.com/citypaul/scenarist/commit/ec873c5d7cf845881bf039e452093f2982591a9c)]:
  - @scenarist/core@0.4.7
  - @scenarist/msw-adapter@0.4.7

## 0.4.6

### Patch Changes

- [#412](https://github.com/citypaul/scenarist/pull/412) [`f8210aa`](https://github.com/citypaul/scenarist/commit/f8210aa2d26d2bc2f9fa7ab252de47a835efd7bb) Thanks [@citypaul](https://github.com/citypaul)! - Update project dependencies

- Updated dependencies [[`f8210aa`](https://github.com/citypaul/scenarist/commit/f8210aa2d26d2bc2f9fa7ab252de47a835efd7bb)]:
  - @scenarist/core@0.4.6
  - @scenarist/msw-adapter@0.4.6

## 0.4.5

### Patch Changes

- Updated dependencies [[`bee40ca`](https://github.com/citypaul/scenarist/commit/bee40caffca28478706a11f554ff255139a46b33)]:
  - @scenarist/msw-adapter@0.4.5
  - @scenarist/core@0.4.5

## 0.4.4

### Patch Changes

- Updated dependencies [[`3cb909c`](https://github.com/citypaul/scenarist/commit/3cb909c9bbc7ddaf08ec4238be30a6f5a7579652)]:
  - @scenarist/msw-adapter@0.4.4
  - @scenarist/core@0.4.4

## 0.4.3

### Patch Changes

- Updated dependencies [[`9f0ef5b`](https://github.com/citypaul/scenarist/commit/9f0ef5b1cd953bbbba4b90e2532870f4f83608a4)]:
  - @scenarist/core@0.4.3
  - @scenarist/msw-adapter@0.4.3

## 0.4.2

### Patch Changes

- Updated dependencies [[`c7ca076`](https://github.com/citypaul/scenarist/commit/c7ca07682f9f44e6a5907eb032866631d461ba83)]:
  - @scenarist/core@0.4.2
  - @scenarist/msw-adapter@0.4.2

## 0.4.1

### Patch Changes

- Updated dependencies [[`ad6a8c2`](https://github.com/citypaul/scenarist/commit/ad6a8c2c5f2b2e7f60ff7076a5ec3989a585fe78)]:
  - @scenarist/core@0.4.1
  - @scenarist/msw-adapter@0.4.1

## 0.4.0

### Minor Changes

- [#342](https://github.com/citypaul/scenarist/pull/342) [`4f6b1f9`](https://github.com/citypaul/scenarist/commit/4f6b1f9c5433652ed78fe774c847b8ef274ce1f3) Thanks [@citypaul](https://github.com/citypaul)! - Add conditional afterResponse for stateResponse conditions and debug state endpoint

  **Core:**
  - Add condition-level `afterResponse` support in `stateResponse` - conditions can now override or suppress the mock-level afterResponse
  - Add `getState()` method to ScenarioManager for inspecting current test state
  - Add validation for duplicate `when` clauses in stateResponse conditions
  - Add `getState` endpoint path to config

  **Adapters (Express, Next.js):**
  - Add debug state endpoint (`GET /__scenarist__/state`) for inspecting current test state
  - Add `createStateEndpoint()` method to adapter instances for API consistency
  - Production tree-shaking ensures debug endpoint is not included in production builds

  **Playwright Helpers:**
  - Add `debugState` fixture for inspecting current test state in Playwright tests
  - Add `waitForDebugState` fixture for waiting on state conditions
  - Add `scenaristStateEndpoint` configuration option

### Patch Changes

- [#344](https://github.com/citypaul/scenarist/pull/344) [`9fdb9d9`](https://github.com/citypaul/scenarist/commit/9fdb9d96d910c02bfa08c8a7fee2831399c3ec23) Thanks [@citypaul](https://github.com/citypaul)! - docs: add debug state endpoint and fixtures documentation
  - Document `GET /__scenarist__/state` debug endpoint for inspecting test state
  - Document `debugState` and `waitForDebugState` Playwright fixtures
  - Add examples for debugging multi-stage flows with state-aware mocking
  - Link to ADR-0020 for conditional afterResponse design rationale

- Updated dependencies [[`4f6b1f9`](https://github.com/citypaul/scenarist/commit/4f6b1f9c5433652ed78fe774c847b8ef274ce1f3)]:
  - @scenarist/core@0.4.0
  - @scenarist/msw-adapter@0.4.0

## 0.3.3

### Patch Changes

- Updated dependencies [[`cdfeca3`](https://github.com/citypaul/scenarist/commit/cdfeca3b85b353274fb105ae3c147b9cbf712e61)]:
  - @scenarist/msw-adapter@0.3.3
  - @scenarist/core@0.3.3

## 0.3.2

### Patch Changes

- [#333](https://github.com/citypaul/scenarist/pull/333) [`ae42e91`](https://github.com/citypaul/scenarist/commit/ae42e9150effa29b061ee811f849ff6e9c3947df) Thanks [@citypaul](https://github.com/citypaul)! - docs: add Logging & Debugging section to READMEs

  Added comprehensive logging documentation to both adapter READMEs including:
  - Quick start example with `createConsoleLogger`
  - Environment variable pattern for easy toggling
  - Log levels reference table
  - Link to full logging documentation

  This improves discoverability for developers who look at the README first.

- Updated dependencies []:
  - @scenarist/core@0.3.2
  - @scenarist/msw-adapter@0.3.2

## 0.3.1

### Patch Changes

- Updated dependencies [[`401d57d`](https://github.com/citypaul/scenarist/commit/401d57d58e740905b1ae8d2cdba3edf03268661d)]:
  - @scenarist/core@0.3.1
  - @scenarist/msw-adapter@0.3.1

## 0.3.0

### Minor Changes

- [#322](https://github.com/citypaul/scenarist/pull/322) [`948fd31`](https://github.com/citypaul/scenarist/commit/948fd3156ef53f4afe202d99ad60a16f86b5d2ac) Thanks [@citypaul](https://github.com/citypaul)! - ## Logging Infrastructure

  Add comprehensive logging infrastructure for debugging scenario matching, state management, and request handling.

  ### New Features
  - **ConsoleLogger**: Human-readable or JSON output with colored test IDs, category icons, and level filtering
  - **NoOpLogger**: Zero-overhead silent logger (default)
  - **Logger Port**: Interface for custom logger implementations (Winston, Pino, etc.)

  ### Log Events

  | Category | Events                                                                               |
  | -------- | ------------------------------------------------------------------------------------ |
  | scenario | `scenario_registered`, `scenario_switched`, `scenario_cleared`, `scenario_not_found` |
  | matching | `mock_candidates_found`, `mock_match_evaluated`, `mock_selected`, `mock_no_match`    |

  ### Usage

  ```typescript
  import {
    createScenarist,
    createConsoleLogger,
  } from "@scenarist/express-adapter";

  const scenarist = createScenarist({
    enabled: true,
    scenarios,
    logger: createConsoleLogger({
      level: "debug",
      categories: ["scenario", "matching"],
      format: "pretty", // or 'json'
    }),
  });
  ```

  ### Environment Variable Pattern

  ```bash
  # Enable logging via environment variable
  SCENARIST_LOG=1 pnpm test
  ```

  ### Vitest Configuration

  Add `disableConsoleIntercept: true` to `vitest.config.ts` to see logging output for passing tests.

### Patch Changes

- Updated dependencies [[`948fd31`](https://github.com/citypaul/scenarist/commit/948fd3156ef53f4afe202d99ad60a16f86b5d2ac), [`4aed6dc`](https://github.com/citypaul/scenarist/commit/4aed6dc29c6cf44b6c1d0b0c8824116c50bc265c)]:
  - @scenarist/core@0.3.0
  - @scenarist/msw-adapter@0.3.0

## 0.2.1

### Patch Changes

- Updated dependencies [[`630c3ec`](https://github.com/citypaul/scenarist/commit/630c3ec4063ca3ccc846b5e1e89697988a050809)]:
  - @scenarist/core@0.2.1
  - @scenarist/msw-adapter@0.2.1

## 0.2.0

### Minor Changes

- [#310](https://github.com/citypaul/scenarist/pull/310) [`ec877f8`](https://github.com/citypaul/scenarist/commit/ec877f8dbe67f65ec5d3449f6dbca4b942685470) Thanks [@citypaul](https://github.com/citypaul)! - feat: State-aware mocking (ADR-0019) now complete across all adapters

  Adds three new state-aware mocking capabilities that enable state machine patterns where mock behavior changes based on accumulated state from previous requests:
  - **stateResponse**: Return different responses based on current test state
  - **afterResponse.setState**: Mutate state after returning a response
  - **match.state + captureState**: Select mocks based on captured state

  Example usage:

  ```typescript
  const loanWorkflow: ScenaristScenario = {
    id: "loanApplication",
    mocks: [
      {
        method: "GET",
        url: "https://api.example.com/loan/status",
        stateResponse: {
          default: { status: 200, body: { status: "pending" } },
          conditions: [
            {
              when: { step: "submitted" },
              then: { status: 200, body: { status: "reviewing" } },
            },
            {
              when: { step: "reviewed" },
              then: { status: 200, body: { status: "approved" } },
            },
          ],
        },
      },
      {
        method: "POST",
        url: "https://api.example.com/loan/submit",
        response: { status: 200, body: { success: true } },
        afterResponse: { setState: { step: "submitted" } },
      },
    ],
  };
  ```

  State is automatically isolated per test ID and reset when switching scenarios.

### Patch Changes

- [#313](https://github.com/citypaul/scenarist/pull/313) [`b819820`](https://github.com/citypaul/scenarist/commit/b8198205caf10145c27e0b10c67b02715ba743c3) Thanks [@citypaul](https://github.com/citypaul)! - docs: Add state-aware mocking documentation
  - Add comprehensive documentation page for state-aware mocking (ADR-0019)
  - Document three capabilities: state-driven responses, state transitions, and state-driven matching
  - Update stateful-mocks page to differentiate from state-aware mocking
  - Update combining-features page with state-aware mocking examples
  - Update all package READMEs with state-aware mocking links

- Updated dependencies [[`ec877f8`](https://github.com/citypaul/scenarist/commit/ec877f8dbe67f65ec5d3449f6dbca4b942685470), [`b819820`](https://github.com/citypaul/scenarist/commit/b8198205caf10145c27e0b10c67b02715ba743c3)]:
  - @scenarist/core@0.2.0
  - @scenarist/msw-adapter@0.2.0

## 0.1.16

### Patch Changes

- [#302](https://github.com/citypaul/scenarist/pull/302) [`55be2ec`](https://github.com/citypaul/scenarist/commit/55be2ec37db61eef11f57abda595ef8efef734b1) Thanks [@citypaul](https://github.com/citypaul)! - Sync all package versions and add internal packages to fixed version group

  This release ensures all Scenarist packages are versioned together:
  - Added `@scenarist/core` and `@scenarist/msw-adapter` to the fixed version group
  - All packages now release with synchronized version numbers
  - Prevents version drift between internal and published packages

- Updated dependencies [[`55be2ec`](https://github.com/citypaul/scenarist/commit/55be2ec37db61eef11f57abda595ef8efef734b1)]:
  - @scenarist/core@0.1.16
  - @scenarist/msw-adapter@0.1.16

## 0.1.15

### Patch Changes

- Updated dependencies [[`ec071b0`](https://github.com/citypaul/scenarist/commit/ec071b079c3e1c28312ca6471fc57259b3db85d8)]:
  - @scenarist/core@0.1.3
  - @scenarist/msw-adapter@0.1.3

## 0.1.14

### Patch Changes

- [#298](https://github.com/citypaul/scenarist/pull/298) [`fef07e4`](https://github.com/citypaul/scenarist/commit/fef07e4111ab0114dc860ef7e95a902237a72459) Thanks [@citypaul](https://github.com/citypaul)! - Simplify `createScenarist()` to synchronous API, aligning with Next.js adapters

  **API Change:**

  ```typescript
  // Before (async)
  const scenarist = await createScenarist({ enabled: true, scenarios });

  // After (sync)
  const scenarist = createScenarist({ enabled, scenarios });
  ```

  Investigation proved dynamic imports don't enable tree-shaking (conditional exports do), so the async pattern was unnecessary. This change provides a consistent developer experience across all Scenarist adapters.

## 0.1.13

### Patch Changes

- [#296](https://github.com/citypaul/scenarist/pull/296) [`7f3b441`](https://github.com/citypaul/scenarist/commit/7f3b44154bcb2009a5216cd63135a2baaf26a85b) Thanks [@citypaul](https://github.com/citypaul)! - docs: fix Express createScenarist() documentation to show async/await pattern

  The `createScenarist()` function in the Express adapter returns a `Promise<ExpressScenarist<T> | undefined>`, but documentation examples incorrectly showed synchronous usage without `await`. This caused TypeScript errors when users followed the documentation.

  **Changes:**
  - Updated all Express documentation to use `await createScenarist(...)`
  - Added factory function pattern for test setup (avoiding `let` variables)
  - Fixed examples in README.md, getting-started.mdx, example-app.mdx, and related docs
  - Added explicit notes that createScenarist is async where relevant

## 0.1.12

### Patch Changes

- [#292](https://github.com/citypaul/scenarist/pull/292) [`3f8345e`](https://github.com/citypaul/scenarist/commit/3f8345e773aec1d5632463e94482fcf5576ce2cd) Thanks [@citypaul](https://github.com/citypaul)! - ### Documentation
  - Document Next.js multi-process singleton fix with links to GitHub issues ([vercel/next.js#68572](https://github.com/vercel/next.js/discussions/68572), [mswjs/msw#1644](https://github.com/mswjs/msw/issues/1644))
  - Add prominent package-specific documentation links to each README
  - Improve Next.js adapter README with router-specific getting started links (App Router / Pages Router)

## 0.1.11

### Patch Changes

- [#290](https://github.com/citypaul/scenarist/pull/290) [`dd3b8db`](https://github.com/citypaul/scenarist/commit/dd3b8db64e5b55d2f84ccd918caa5dc4372f0d11) Thanks [@citypaul](https://github.com/citypaul)! - Add tool comparison link to documentation tables

  Adds link to new comparison documentation section in package README documentation tables.

## 0.1.10

### Patch Changes

- [#285](https://github.com/citypaul/scenarist/pull/285) [`e855d57`](https://github.com/citypaul/scenarist/commit/e855d57dcdc32e0f508d45321e8712180b3557e3) Thanks [@citypaul](https://github.com/citypaul)! - docs: clarify scenario-based testing terminology
  - Add clear definition of "scenario-based testing" to distinguish from true E2E tests
  - Update terminology from "E2E tests" to "scenario-based tests" where appropriate
  - Remove internal testing documentation from package READMEs (consumer-focused)
  - Add prominent documentation links to scenarist.io

## 0.1.9

## 0.1.8

## 0.1.7

### Patch Changes

- [#254](https://github.com/citypaul/scenarist/pull/254) [`a21aaed`](https://github.com/citypaul/scenarist/commit/a21aaed8ee4bc1daade6af53a513e90b24a3c676) Thanks [@citypaul](https://github.com/citypaul)! - fix(security): add prototype pollution guards and Object.hasOwn checks
  - Add `isDangerousKey` guard to block `__proto__`, `constructor`, `prototype` keys
  - Use `Object.hasOwn` before reading object properties to prevent inherited property access
  - Replace direct property assignment with `Object.defineProperty` for safer writes
  - Add fuzz tests verifying security properties hold for arbitrary inputs

## 0.1.6

### Patch Changes

- [#251](https://github.com/citypaul/scenarist/pull/251) [`5503ae5`](https://github.com/citypaul/scenarist/commit/5503ae51f4833616cc62db7d154368e3c2a0d696) Thanks [@citypaul](https://github.com/citypaul)! - docs: improve documentation and terminology consistency
  - Replace "E2E testing" terminology with "scenario-based testing" for clarity
  - Add documentation links to scenarist.io in all adapter READMEs
  - Highlight React Server Components testing capability in Next.js adapter
  - Add links to parallel testing, philosophy, and getting started guides

## 0.1.5

### Patch Changes

- Updated dependencies [[`8f8c85b`](https://github.com/citypaul/scenarist/commit/8f8c85bced0936ea6f6bbce26b52282bebdfe5ab)]:
  - @scenarist/core@0.1.2
  - @scenarist/msw-adapter@0.1.2

## 0.1.4

### Patch Changes

- [#235](https://github.com/citypaul/scenarist/pull/235) [`1b6d45f`](https://github.com/citypaul/scenarist/commit/1b6d45f645ae0f4b054826b042eed3b4510915d6) Thanks [@citypaul](https://github.com/citypaul)! - Security dependency updates and CI workflow fix to prevent SBOM artifacts from being committed to release PRs

- Updated dependencies [[`1b6d45f`](https://github.com/citypaul/scenarist/commit/1b6d45f645ae0f4b054826b042eed3b4510915d6)]:
  - @scenarist/core@0.1.1
  - @scenarist/msw-adapter@0.1.1

## 0.1.3

### Patch Changes

- Updated dependencies [[`628061f`](https://github.com/citypaul/scenarist/commit/628061f9b0b00f37be03a8a91d4a906e33056776)]:
  - @scenarist/core@0.1.0
  - @scenarist/msw-adapter@0.1.0

## 0.1.2

### Patch Changes

- Updated dependencies [[`e66d285`](https://github.com/citypaul/scenarist/commit/e66d285848ad9c3b58e72db0e653d6a41c37b9ba)]:
  - @scenarist/core@0.0.2
  - @scenarist/msw-adapter@0.0.2

## 0.1.1

### Patch Changes

- Updated dependencies [[`b31f998`](https://github.com/citypaul/scenarist/commit/b31f99820320d3d07e5503fc26c69897e98f6795)]:
  - @scenarist/core@0.0.1
  - @scenarist/msw-adapter@0.0.1

## 0.1.0

### Minor Changes

- [#164](https://github.com/citypaul/scenarist/pull/164) [`42e5798`](https://github.com/citypaul/scenarist/commit/42e5798860906ad59ea22883728fe37db865b652) Thanks [@citypaul](https://github.com/citypaul)! - Initial beta release of Scenarist - a hexagonal architecture library for MSW-based mock scenarios in E2E testing.

  ### Features
  - **Runtime scenario switching** - Switch backend states without application restarts
  - **Test ID isolation** - Run concurrent tests with different backend states via test IDs
  - **Request content matching** - Match requests by body, headers, query params, and regex patterns
  - **Response sequences** - Support polling and state machine patterns with ordered responses
  - **Stateful mocks** - Capture and inject state between requests using templates
  - **Production tree-shaking** - Zero overhead in production bundles via conditional exports

  ### Packages
  - `@scenarist/express-adapter` - Express middleware integration
  - `@scenarist/nextjs-adapter` - Next.js App Router and Pages Router support
  - `@scenarist/playwright-helpers` - Playwright test utilities for scenario switching
