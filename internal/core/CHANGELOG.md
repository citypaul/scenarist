# @scenarist/core

## 0.5.4

### Patch Changes

- [#626](https://github.com/citypaul/scenarist/pull/626) [`e576846`](https://github.com/citypaul/scenarist/commit/e5768464ed995d8c1169e52bb671417dd5867504) Thanks [@citypaul](https://github.com/citypaul)! - Security maintenance release following full remediation of open Dependabot and CodeQL code-scanning alerts across the workspace and example/demo apps, plus migration to a zero-dependency pnpm-based license checker.

## 0.5.3

No changes in this release.

## 0.5.2

### Patch Changes

- [#606](https://github.com/citypaul/scenarist/pull/606) [`f9dd2e3`](https://github.com/citypaul/scenarist/commit/f9dd2e364cd3febc49880a856a1fe60d0dbd7942) Thanks [@citypaul](https://github.com/citypaul)! - Raise the minimum `zod` version to `^4.6.7` to remediate GHSA-mrhx-c7xc-m3w5 (memory exhaustion when validating oversized constrained collections).

- [#605](https://github.com/citypaul/scenarist/pull/605) [`3f82bd2`](https://github.com/citypaul/scenarist/commit/3f82bd2c1804e9742707b5fecba1f8185b895fa1) Thanks [@citypaul](https://github.com/citypaul)! - Sequences on different endpoints no longer share one position. Each sequence mock now advances only when a request is served by that mock.

  Previously a sequence's position was keyed by the mock's place among the mocks that matched the request's URL and method, so every endpoint with a single sequence mock used the same counter per test ID and scenario. Calling one endpoint could:

  - skip steps in another endpoint's sequence,
  - return a 500 `HANDLER_ERROR` when the shared position ran past the end of a shorter sequence,
  - report `SEQUENCE_EXHAUSTED` for a `repeat: 'none'` sequence that had never been called.

  Positions are now keyed by the mock's scenario and its index in that scenario's `mocks` array. The `mock_selected` and `mock_match_evaluated` logs now identify a mock the same way: `mockScenarioId` is the scenario that defines it and `mockIndex` is its index in that scenario's `mocks` array. `mockScenarioId` can differ from the log's `scenarioId`, which is the active scenario, because default-scenario mocks are candidates while another scenario is active. The "Mock has neither response nor sequence field" error reports the defining scenario too.

  A conditional `repeat: 'none'` sequence in the default scenario is now exhausted after one pass when `default` is also the explicitly active scenario. Previously it was served twice.

  Switching scenario for one test ID no longer resets sequences of another test ID that starts with the same characters followed by a colon (for example `checkout` and `checkout:retry`).

  If you call `ResponseSelector.selectResponse` from your own adapter, each `ScenaristMockWithParams` now requires `scenarioId` and `mockIndex`: the scenario that defines the mock and the mock's index in that scenario's `mocks` array.

## 0.5.1

No changes in this release.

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

## 0.4.15

### Patch Changes

- [#533](https://github.com/citypaul/scenarist/pull/533) [`d254d47`](https://github.com/citypaul/scenarist/commit/d254d4758ae505505faf59995128533329cb56be) Thanks [@citypaul](https://github.com/citypaul)! - Raise the minimum `zod` version to 4.6.5 as part of remediating the September 2026 Dependabot and code-scanning findings. The published type declarations now reference `z.ZodInstanceOf`, which zod added in 4.6.0.

## 0.4.14

### Patch Changes

- [#527](https://github.com/citypaul/scenarist/pull/527) [`c87e0c1`](https://github.com/citypaul/scenarist/commit/c87e0c14402d490848a9bf64256f10cfee04afa5) Thanks [@citypaul](https://github.com/citypaul)! - Remediate Dependabot security findings with available patched versions and keep overlapping Express and Next.js adapters compatible with the upgraded MSW interceptor stack. The extract-zip advisory (GHSA-jmr9-qjv8-65gv) remains unresolved because upstream provides no patched version.

## 0.4.13

### Patch Changes

- [#515](https://github.com/citypaul/scenarist/pull/515) [`6ad7746`](https://github.com/citypaul/scenarist/commit/6ad7746829796ee3d9f4f60acecf564d06cf13ab) Thanks [@citypaul](https://github.com/citypaul)! - Reject unsafe serialized regex patterns at the runtime matching boundary and scope the Semgrep suppression to validated RegExp construction.

- [#518](https://github.com/citypaul/scenarist/pull/518) [`5b6d6b8`](https://github.com/citypaul/scenarist/commit/5b6d6b8820e40b23bde019ab69a947d84abd6704) Thanks [@citypaul](https://github.com/citypaul)! - Clarify internal regex matching trust-boundary types.

## 0.4.12

### Patch Changes

- [#516](https://github.com/citypaul/scenarist/pull/516) [`1bca0b2`](https://github.com/citypaul/scenarist/commit/1bca0b24b04f58884e79666a1ba0563c5a0e6c9e) Thanks [@citypaul](https://github.com/citypaul)! - Harden release workflows to avoid unpinned npm command usage in Scorecard scans.

## 0.4.11

### Patch Changes

- [#494](https://github.com/citypaul/scenarist/pull/494) [`9f375c9`](https://github.com/citypaul/scenarist/commit/9f375c9c2fb7cc135a794a8346e6c49f29a36646) Thanks [@citypaul](https://github.com/citypaul)! - fix(deps): resolve Dependabot security vulnerabilities in demo apps

- [#495](https://github.com/citypaul/scenarist/pull/495) [`10719c8`](https://github.com/citypaul/scenarist/commit/10719c8441b55202d7efd9cba167c2d6f585cea6) Thanks [@citypaul](https://github.com/citypaul)! - Fix 15 Dependabot security vulnerabilities in transitive dependencies

- [#501](https://github.com/citypaul/scenarist/pull/501) [`d50b986`](https://github.com/citypaul/scenarist/commit/d50b9860de5f3abeae4710ac953d3a1f13c883a1) Thanks [@citypaul](https://github.com/citypaul)! - Fix flatted and minimatch security vulnerabilities in transitive dependencies

- [#498](https://github.com/citypaul/scenarist/pull/498) [`2815307`](https://github.com/citypaul/scenarist/commit/2815307eefcfba060da3b91c600a505faa619a6b) Thanks [@citypaul](https://github.com/citypaul)! - Fix undici, tar, and svgo security vulnerabilities in transitive dependencies

## 0.4.10

### Patch Changes

- [#471](https://github.com/citypaul/scenarist/pull/471) [`686945f`](https://github.com/citypaul/scenarist/commit/686945f4b1184f657500b832f92f981b73e07556) Thanks [@citypaul](https://github.com/citypaul)! - Fix security vulnerabilities in transitive dependencies

## 0.4.9

### Patch Changes

- [#469](https://github.com/citypaul/scenarist/pull/469) [`ccb2b84`](https://github.com/citypaul/scenarist/commit/ccb2b84175b73fbe8f287896c468ff992ece89ba) Thanks [@citypaul](https://github.com/citypaul)! - refactor: decompose large functions and extract shared utilities in core
  - Extract duplicated `isRecord` and `isDangerousKey` into shared `type-guards` module
  - Decompose `selectResponse` (~266 lines) into focused helpers (~25-35 lines each)
  - Extract error factory functions matching existing codebase patterns
  - Extract `applyTemplatesToString` from `applyTemplates`
  - Remove `console.error` that bypassed the Logger port in `matchesRegex`

## 0.4.8

### Patch Changes

- [#457](https://github.com/citypaul/scenarist/pull/457) [`c32cad9`](https://github.com/citypaul/scenarist/commit/c32cad9a47ac2809d315af637d1ec987432cceed) Thanks [@citypaul](https://github.com/citypaul)! - Fix 4 transitive dependency vulnerabilities (devalue, h3, diff) by bumping astro to 5.17.2 in apps/docs

- [#458](https://github.com/citypaul/scenarist/pull/458) [`dc12e3e`](https://github.com/citypaul/scenarist/commit/dc12e3edb8695a6c3babfaaa0cbe40f6b7ed3dcc) Thanks [@citypaul](https://github.com/citypaul)! - Update dependencies across all packages including eslint 10, vitest 4.0.18, zod 4.3.6, turbo 2.8.7, prettier 3.8.1, and msw 2.12.10

## 0.4.7

### Patch Changes

- [#449](https://github.com/citypaul/scenarist/pull/449) [`ec873c5`](https://github.com/citypaul/scenarist/commit/ec873c5d7cf845881bf039e452093f2982591a9c) Thanks [@citypaul](https://github.com/citypaul)! - Fix 5 transitive dependency vulnerabilities (axios, fast-xml-parser, tar, lodash/lodash-es, qs) via pnpm overrides and wait-on update

## 0.4.6

### Patch Changes

- [#412](https://github.com/citypaul/scenarist/pull/412) [`f8210aa`](https://github.com/citypaul/scenarist/commit/f8210aa2d26d2bc2f9fa7ab252de47a835efd7bb) Thanks [@citypaul](https://github.com/citypaul)! - Update project dependencies

## 0.4.5

## 0.4.4

## 0.4.3

### Patch Changes

- [#366](https://github.com/citypaul/scenarist/pull/366) [`9f0ef5b`](https://github.com/citypaul/scenarist/commit/9f0ef5b1cd953bbbba4b90e2532870f4f83608a4) Thanks [@citypaul](https://github.com/citypaul)! - chore: fix attest-build-provenance version comment (v1.4.4 → v3.0.0)

## 0.4.2

### Patch Changes

- [#348](https://github.com/citypaul/scenarist/pull/348) [`c7ca076`](https://github.com/citypaul/scenarist/commit/c7ca07682f9f44e6a5907eb032866631d461ba83) Thanks [@citypaul](https://github.com/citypaul)! - Add signed release artifacts to GitHub Releases for OpenSSF Scorecard compliance

  Package tarballs are now cryptographically signed with Sigstore/Cosign and uploaded to GitHub Releases alongside their signature bundles (.sig files). This satisfies the OpenSSF Scorecard "Signed-Releases" check.

## 0.4.1

### Patch Changes

- [#346](https://github.com/citypaul/scenarist/pull/346) [`ad6a8c2`](https://github.com/citypaul/scenarist/commit/ad6a8c2c5f2b2e7f60ff7076a5ec3989a585fe78) Thanks [@citypaul](https://github.com/citypaul)! - Add build provenance attestations to release workflow

  This release includes cryptographically signed build provenance attestations that verify the packages were built from this repository via GitHub Actions. Attestations can be viewed at https://github.com/citypaul/scenarist/attestations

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

## 0.3.3

## 0.3.2

## 0.3.1

### Patch Changes

- [#330](https://github.com/citypaul/scenarist/pull/330) [`401d57d`](https://github.com/citypaul/scenarist/commit/401d57d58e740905b1ae8d2cdba3edf03268661d) Thanks [@citypaul](https://github.com/citypaul)! - ## State Logging for Debugging

  Add state operation logging to help debug stateResponse and afterResponse.setState behavior.

  ### New Log Events

  | Category | Event                     | Description                                        |
  | -------- | ------------------------- | -------------------------------------------------- |
  | state    | `state_set`               | Logged when `afterResponse.setState` is called     |
  | state    | `state_response_resolved` | Logged when stateResponse conditions are evaluated |

  ### Log Data

  **`state_set`:**
  - `setState`: The state object being set

  **`state_response_resolved`:**
  - `result`: "default" or "condition"
  - `currentState`: Current test state at evaluation time
  - `conditionsCount`: Number of conditions in stateResponse
  - `matchedWhen`: The matching condition's `when` clause (or null for default)
  - `reason`: "no_state_manager" when stateManager not provided

  ### Usage

  Enable the "state" category in your logger configuration:

  ```typescript
  createConsoleLogger({
    level: "debug",
    categories: ["scenario", "matching", "state"],
  });
  ```

  Run tests with `SCENARIST_LOG=1` to see state operation logs.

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

- [#324](https://github.com/citypaul/scenarist/pull/324) [`4aed6dc`](https://github.com/citypaul/scenarist/commit/4aed6dc29c6cf44b6c1d0b0c8824116c50bc265c) Thanks [@citypaul](https://github.com/citypaul)! - Add robust error handling with graceful degradation

  **New Features:**
  - `ScenaristError` base class with error codes, context, and actionable hints
  - `ErrorCodes` constants for programmatic error handling
  - `ErrorBehaviors` configuration (`throw` | `warn` | `ignore`) for:
    - `onNoMockFound` - when no mock matches a request
    - `onSequenceExhausted` - when sequence runs out of responses
    - `onMissingTestId` - when request lacks test ID header
  - MSW handler error boundary with logging and 500 responses
  - `LogCategories` and `LogEvents` typed constants for structured logging
  - Comprehensive scenario validation at registration time

  **Error Codes:**
  - `SCENARIO_NOT_FOUND` - scenario doesn't exist
  - `DUPLICATE_SCENARIO` - scenario ID already registered
  - `NO_MOCK_FOUND` - no mock matched request
  - `SEQUENCE_EXHAUSTED` - sequence has no more responses
  - `MISSING_TEST_ID` - request missing test ID header
  - `VALIDATION_ERROR` - invalid scenario definition

## 0.2.1

### Patch Changes

- [#317](https://github.com/citypaul/scenarist/pull/317) [`630c3ec`](https://github.com/citypaul/scenarist/commit/630c3ec4063ca3ccc846b5e1e89697988a050809) Thanks [@citypaul](https://github.com/citypaul)! - fix: give stateResponse mocks same fallback specificity as sequence mocks

  Fixed a bug where `stateResponse` mocks received specificity 0 while `sequence` mocks received specificity 1, causing sequences in default scenarios to always override stateResponse mocks in active scenarios.

  The fix ensures both `sequence` and `stateResponse` mocks have equal fallback specificity (1), allowing the "last fallback wins" tiebreaker to work correctly when overriding default scenario mocks.

  Fixes #316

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

## 0.1.16

### Patch Changes

- [#302](https://github.com/citypaul/scenarist/pull/302) [`55be2ec`](https://github.com/citypaul/scenarist/commit/55be2ec37db61eef11f57abda595ef8efef734b1) Thanks [@citypaul](https://github.com/citypaul)! - Sync all package versions and add internal packages to fixed version group

  This release ensures all Scenarist packages are versioned together:
  - Added `@scenarist/core` and `@scenarist/msw-adapter` to the fixed version group
  - All packages now release with synchronized version numbers
  - Prevents version drift between internal and published packages

## 0.1.3

### Patch Changes

- [#300](https://github.com/citypaul/scenarist/pull/300) [`ec071b0`](https://github.com/citypaul/scenarist/commit/ec071b079c3e1c28312ca6471fc57259b3db85d8) Thanks [@citypaul](https://github.com/citypaul)! - Fix dependency declarations to prevent version conflicts

  **@scenarist/playwright-helpers:**
  - Move `@playwright/test` from dependencies to peerDependencies
  - Prevents bundling Playwright, allowing consumers to use their own installation

  **@scenarist/core:**
  - Remove unused `msw` dependency (was never imported in source code)
  - Core is a pure hexagonal domain with no MSW dependency; MSW integration lives in msw-adapter

## 0.1.2

### Patch Changes

- [#240](https://github.com/citypaul/scenarist/pull/240) [`8f8c85b`](https://github.com/citypaul/scenarist/commit/8f8c85bced0936ea6f6bbce26b52282bebdfe5ab) Thanks [@citypaul](https://github.com/citypaul)! - Security fixes for prototype pollution and ReDoS vulnerabilities
  - **Prototype pollution prevention**: Guard against `__proto__`, `constructor`, and `prototype` keys in `InMemoryStateManager` state paths
  - **ReDoS prevention**: Limit regex capture groups to 256 characters in template replacement to prevent catastrophic backtracking

  These fixes address GitHub code scanning alerts #72, #73, and #92.

## 0.1.1

### Patch Changes

- [#235](https://github.com/citypaul/scenarist/pull/235) [`1b6d45f`](https://github.com/citypaul/scenarist/commit/1b6d45f645ae0f4b054826b042eed3b4510915d6) Thanks [@citypaul](https://github.com/citypaul)! - Security dependency updates and CI workflow fix to prevent SBOM artifacts from being committed to release PRs

## 0.1.0

### Minor Changes

- [#187](https://github.com/citypaul/scenarist/pull/187) [`628061f`](https://github.com/citypaul/scenarist/commit/628061f9b0b00f37be03a8a91d4a906e33056776) Thanks [@citypaul](https://github.com/citypaul)! - Sync internal package versions and republish with OIDC

  Bumps internal packages to 0.1.0 to align with adapter package versions (0.1.x).
  Previous 0.0.2 publish failed due to OIDC not being configured on npm.

## 0.0.2

### Patch Changes

- [#185](https://github.com/citypaul/scenarist/pull/185) [`e66d285`](https://github.com/citypaul/scenarist/commit/e66d285848ad9c3b58e72db0e653d6a41c37b9ba) Thanks [@citypaul](https://github.com/citypaul)! - Republish internal packages with actual code

  The 0.0.1 versions on npm are placeholder packages for OIDC trusted publishing setup.
  This release publishes the actual implementation code.

## 0.0.1

### Patch Changes

- [#182](https://github.com/citypaul/scenarist/pull/182) [`b31f998`](https://github.com/citypaul/scenarist/commit/b31f99820320d3d07e5503fc26c69897e98f6795) Thanks [@citypaul](https://github.com/citypaul)! - Make internal packages publishable to npm

  Previously, `@scenarist/core` and `@scenarist/msw-adapter` were marked as private, but they are dependencies of the public adapter packages. When users installed adapters from npm, these internal dependencies could not be resolved.

  This change makes both internal packages publishable so they will be available on npm as transitive dependencies.
