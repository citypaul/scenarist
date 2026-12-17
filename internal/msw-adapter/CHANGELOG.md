# @scenarist/msw-adapter

## 0.5.4

### Patch Changes

- [#626](https://github.com/citypaul/scenarist/pull/626) [`e576846`](https://github.com/citypaul/scenarist/commit/e5768464ed995d8c1169e52bb671417dd5867504) Thanks [@citypaul](https://github.com/citypaul)! - Security maintenance release following full remediation of open Dependabot and CodeQL code-scanning alerts across the workspace and example/demo apps, plus migration to a zero-dependency pnpm-based license checker.
- Updated dependencies [[`e576846`](https://github.com/citypaul/scenarist/commit/e5768464ed995d8c1169e52bb671417dd5867504)]:
  - @scenarist/core@0.5.4

## 0.5.3

### Patch Changes

- Updated dependencies []:
  - @scenarist/core@0.5.3

## 0.5.2

### Patch Changes

- [#605](https://github.com/citypaul/scenarist/pull/605) [`3f82bd2`](https://github.com/citypaul/scenarist/commit/3f82bd2c1804e9742707b5fecba1f8185b895fa1) Thanks [@citypaul](https://github.com/citypaul)! - Sequences on different endpoints no longer share one position. Each sequence mock now advances only when a request is served by that mock.

  Previously a sequence's position was keyed by the mock's place among the mocks that matched the request's URL and method, so every endpoint with a single sequence mock used the same counter per test ID and scenario. Calling one endpoint could:

  - skip steps in another endpoint's sequence,
  - return a 500 `HANDLER_ERROR` when the shared position ran past the end of a shorter sequence,
  - report `SEQUENCE_EXHAUSTED` for a `repeat: 'none'` sequence that had never been called.

  Positions are now keyed by the mock's scenario and its index in that scenario's `mocks` array. The `mock_selected` and `mock_match_evaluated` logs now identify a mock the same way: `mockScenarioId` is the scenario that defines it and `mockIndex` is its index in that scenario's `mocks` array. `mockScenarioId` can differ from the log's `scenarioId`, which is the active scenario, because default-scenario mocks are candidates while another scenario is active. The "Mock has neither response nor sequence field" error reports the defining scenario too.

  A conditional `repeat: 'none'` sequence in the default scenario is now exhausted after one pass when `default` is also the explicitly active scenario. Previously it was served twice.

  Switching scenario for one test ID no longer resets sequences of another test ID that starts with the same characters followed by a colon (for example `checkout` and `checkout:retry`).

  If you call `ResponseSelector.selectResponse` from your own adapter, each `ScenaristMockWithParams` now requires `scenarioId` and `mockIndex`: the scenario that defines the mock and the mock's index in that scenario's `mocks` array.

- Updated dependencies [[`f9dd2e3`](https://github.com/citypaul/scenarist/commit/f9dd2e364cd3febc49880a856a1fe60d0dbd7942), [`3f82bd2`](https://github.com/citypaul/scenarist/commit/3f82bd2c1804e9742707b5fecba1f8185b895fa1)]:
  - @scenarist/core@0.5.2

## 0.5.1

### Patch Changes

- Updated dependencies []:
  - @scenarist/core@0.5.1

## 0.5.0

### Minor Changes

- [#556](https://github.com/citypaul/scenarist/pull/556) [`2b5ee8e`](https://github.com/citypaul/scenarist/commit/2b5ee8eff7fd043ca26b16d0761bfd6813a7f42a) Thanks [@citypaul](https://github.com/citypaul)! - `errorBehaviors` and `logger` now reach request handling. Previously the Express and Next.js adapters dropped them, so `onNoMockFound`, `onSequenceExhausted` and `onMissingTestId` had no effect and `warn` never logged.

  - All three behaviors now default to `'ignore'`, which keeps today's runtime behavior: `strictMode` alone decides unmatched requests (pass through, or `501` when `strictMode: true`).
  - **The documented default changes from `'throw'` to `'ignore'`.** The `'throw'` default never took effect, and wiring it in as-is would have made every unmatched request return `500`, including in-process calls to your own app (for example with supertest). If you set only some behaviors, for example `errorBehaviors: { onNoMockFound: 'warn' }`, the ones you leave out are now `'ignore'`, not `'throw'`. Set them explicitly if you want `'throw'`.
  - `'throw'` responds `500` with a JSON body carrying the error `code` and `message`. `'warn'` logs through the configured `logger`, then defers to `strictMode`.
  - When several Scenarist instances share the MSW server, a `'throw'` from one instance is used only if no other instance has a mock for the request.
  - `onMissingTestId` applies only when no test ID resolves. Adapters still fall back to `defaultTestId`; set `defaultTestId: ''` to make a missing `x-scenarist-test-id` header an error.

### Patch Changes

- Updated dependencies [[`2b5ee8e`](https://github.com/citypaul/scenarist/commit/2b5ee8eff7fd043ca26b16d0761bfd6813a7f42a), [`2b5ee8e`](https://github.com/citypaul/scenarist/commit/2b5ee8eff7fd043ca26b16d0761bfd6813a7f42a)]:
  - @scenarist/core@0.5.0

## 0.4.15

### Patch Changes

- Updated dependencies [[`d254d47`](https://github.com/citypaul/scenarist/commit/d254d4758ae505505faf59995128533329cb56be)]:
  - @scenarist/core@0.4.15

## 0.4.14

### Patch Changes

- Updated dependencies [[`c87e0c1`](https://github.com/citypaul/scenarist/commit/c87e0c14402d490848a9bf64256f10cfee04afa5)]:
  - @scenarist/core@0.4.14

## 0.4.13

### Patch Changes

- Updated dependencies [[`6ad7746`](https://github.com/citypaul/scenarist/commit/6ad7746829796ee3d9f4f60acecf564d06cf13ab), [`5b6d6b8`](https://github.com/citypaul/scenarist/commit/5b6d6b8820e40b23bde019ab69a947d84abd6704)]:
  - @scenarist/core@0.4.13

## 0.4.12

### Patch Changes

- [#516](https://github.com/citypaul/scenarist/pull/516) [`1bca0b2`](https://github.com/citypaul/scenarist/commit/1bca0b24b04f58884e79666a1ba0563c5a0e6c9e) Thanks [@citypaul](https://github.com/citypaul)! - Harden release workflows to avoid unpinned npm command usage in Scorecard scans.

- Updated dependencies [[`1bca0b2`](https://github.com/citypaul/scenarist/commit/1bca0b24b04f58884e79666a1ba0563c5a0e6c9e)]:
  - @scenarist/core@0.4.12

## 0.4.11

### Patch Changes

- Updated dependencies [[`9f375c9`](https://github.com/citypaul/scenarist/commit/9f375c9c2fb7cc135a794a8346e6c49f29a36646), [`10719c8`](https://github.com/citypaul/scenarist/commit/10719c8441b55202d7efd9cba167c2d6f585cea6), [`d50b986`](https://github.com/citypaul/scenarist/commit/d50b9860de5f3abeae4710ac953d3a1f13c883a1), [`2815307`](https://github.com/citypaul/scenarist/commit/2815307eefcfba060da3b91c600a505faa619a6b)]:
  - @scenarist/core@0.4.11

## 0.4.10

### Patch Changes

- Updated dependencies [[`686945f`](https://github.com/citypaul/scenarist/commit/686945f4b1184f657500b832f92f981b73e07556)]:
  - @scenarist/core@0.4.10

## 0.4.9

### Patch Changes

- Updated dependencies [[`ccb2b84`](https://github.com/citypaul/scenarist/commit/ccb2b84175b73fbe8f287896c468ff992ece89ba)]:
  - @scenarist/core@0.4.9

## 0.4.8

### Patch Changes

- Updated dependencies [[`c32cad9`](https://github.com/citypaul/scenarist/commit/c32cad9a47ac2809d315af637d1ec987432cceed), [`dc12e3e`](https://github.com/citypaul/scenarist/commit/dc12e3edb8695a6c3babfaaa0cbe40f6b7ed3dcc)]:
  - @scenarist/core@0.4.8

## 0.4.7

### Patch Changes

- Updated dependencies [[`ec873c5`](https://github.com/citypaul/scenarist/commit/ec873c5d7cf845881bf039e452093f2982591a9c)]:
  - @scenarist/core@0.4.7

## 0.4.6

### Patch Changes

- [#412](https://github.com/citypaul/scenarist/pull/412) [`f8210aa`](https://github.com/citypaul/scenarist/commit/f8210aa2d26d2bc2f9fa7ab252de47a835efd7bb) Thanks [@citypaul](https://github.com/citypaul)! - Update project dependencies

- Updated dependencies [[`f8210aa`](https://github.com/citypaul/scenarist/commit/f8210aa2d26d2bc2f9fa7ab252de47a835efd7bb)]:
  - @scenarist/core@0.4.6

## 0.4.5

### Patch Changes

- [#396](https://github.com/citypaul/scenarist/pull/396) [`bee40ca`](https://github.com/citypaul/scenarist/commit/bee40caffca28478706a11f554ff255139a46b33) Thanks [@citypaul](https://github.com/citypaul)! - fix(security): redact stack traces from error logs in production

  Stack traces are now only included in error logs when `NODE_ENV !== 'production'`.
  This prevents potential information exposure through log aggregation systems,
  as stack traces can reveal internal file paths, dependency versions, and
  implementation details that could aid attackers.

  Closes #391

- Updated dependencies []:
  - @scenarist/core@0.4.5

## 0.4.4

### Patch Changes

- [#389](https://github.com/citypaul/scenarist/pull/389) [`3cb909c`](https://github.com/citypaul/scenarist/commit/3cb909c9bbc7ddaf08ec4238be30a6f5a7579652) Thanks [@citypaul](https://github.com/citypaul)! - fix(security): prevent internal error message exposure in responses

  Internal error messages are no longer exposed in HTTP error responses as they may contain sensitive information like file paths, database credentials, or implementation details (CWE-209, CWE-497).
  - ScenaristError messages (intentional, safe) are still included in responses
  - Unexpected error details are logged server-side only

- Updated dependencies []:
  - @scenarist/core@0.4.4

## 0.4.3

### Patch Changes

- Updated dependencies [[`9f0ef5b`](https://github.com/citypaul/scenarist/commit/9f0ef5b1cd953bbbba4b90e2532870f4f83608a4)]:
  - @scenarist/core@0.4.3

## 0.4.2

### Patch Changes

- Updated dependencies [[`c7ca076`](https://github.com/citypaul/scenarist/commit/c7ca07682f9f44e6a5907eb032866631d461ba83)]:
  - @scenarist/core@0.4.2

## 0.4.1

### Patch Changes

- Updated dependencies [[`ad6a8c2`](https://github.com/citypaul/scenarist/commit/ad6a8c2c5f2b2e7f60ff7076a5ec3989a585fe78)]:
  - @scenarist/core@0.4.1

## 0.4.0

### Patch Changes

- Updated dependencies [[`4f6b1f9`](https://github.com/citypaul/scenarist/commit/4f6b1f9c5433652ed78fe774c847b8ef274ce1f3)]:
  - @scenarist/core@0.4.0

## 0.3.3

### Patch Changes

- [#336](https://github.com/citypaul/scenarist/pull/336) [`cdfeca3`](https://github.com/citypaul/scenarist/commit/cdfeca3b85b353274fb105ae3c147b9cbf712e61) Thanks [@citypaul](https://github.com/citypaul)! - fix: correct scenario switching priority when active scenario has fallback mock

  When switching from the default scenario to a different scenario, mocks from the
  active scenario now correctly take precedence over default scenario mocks.

  Previously, if the default scenario had a sequence mock (specificity 1) and the
  active scenario had a simple response mock (specificity 0), the default mock
  would incorrectly win due to higher specificity. This violated user expectations
  that switching to a scenario should use that scenario's mocks.

  The fix changes mock selection priority:
  1. If no active scenario is set → use default scenario mocks
  2. If active scenario has a fallback mock (no match criteria) → use ONLY active mocks
  3. If active scenario has only conditional mocks → include default as backup

  A "fallback mock" is one without match criteria - it always matches if URL+method
  match. When an active scenario explicitly covers an endpoint with a fallback mock,
  default scenario mocks for that endpoint are now excluded.

  Closes #335

- Updated dependencies []:
  - @scenarist/core@0.3.3

## 0.3.2

### Patch Changes

- Updated dependencies []:
  - @scenarist/core@0.3.2

## 0.3.1

### Patch Changes

- Updated dependencies [[`401d57d`](https://github.com/citypaul/scenarist/commit/401d57d58e740905b1ae8d2cdba3edf03268661d)]:
  - @scenarist/core@0.3.1

## 0.3.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [[`948fd31`](https://github.com/citypaul/scenarist/commit/948fd3156ef53f4afe202d99ad60a16f86b5d2ac), [`4aed6dc`](https://github.com/citypaul/scenarist/commit/4aed6dc29c6cf44b6c1d0b0c8824116c50bc265c)]:
  - @scenarist/core@0.3.0

## 0.2.1

### Patch Changes

- Updated dependencies [[`630c3ec`](https://github.com/citypaul/scenarist/commit/630c3ec4063ca3ccc846b5e1e89697988a050809)]:
  - @scenarist/core@0.2.1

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

## 0.1.16

### Patch Changes

- [#302](https://github.com/citypaul/scenarist/pull/302) [`55be2ec`](https://github.com/citypaul/scenarist/commit/55be2ec37db61eef11f57abda595ef8efef734b1) Thanks [@citypaul](https://github.com/citypaul)! - Sync all package versions and add internal packages to fixed version group

  This release ensures all Scenarist packages are versioned together:
  - Added `@scenarist/core` and `@scenarist/msw-adapter` to the fixed version group
  - All packages now release with synchronized version numbers
  - Prevents version drift between internal and published packages

- Updated dependencies [[`55be2ec`](https://github.com/citypaul/scenarist/commit/55be2ec37db61eef11f57abda595ef8efef734b1)]:
  - @scenarist/core@0.1.16

## 0.1.3

### Patch Changes

- Updated dependencies [[`ec071b0`](https://github.com/citypaul/scenarist/commit/ec071b079c3e1c28312ca6471fc57259b3db85d8)]:
  - @scenarist/core@0.1.3

## 0.1.2

### Patch Changes

- Updated dependencies [[`8f8c85b`](https://github.com/citypaul/scenarist/commit/8f8c85bced0936ea6f6bbce26b52282bebdfe5ab)]:
  - @scenarist/core@0.1.2

## 0.1.1

### Patch Changes

- [#235](https://github.com/citypaul/scenarist/pull/235) [`1b6d45f`](https://github.com/citypaul/scenarist/commit/1b6d45f645ae0f4b054826b042eed3b4510915d6) Thanks [@citypaul](https://github.com/citypaul)! - Security dependency updates and CI workflow fix to prevent SBOM artifacts from being committed to release PRs

- Updated dependencies [[`1b6d45f`](https://github.com/citypaul/scenarist/commit/1b6d45f645ae0f4b054826b042eed3b4510915d6)]:
  - @scenarist/core@0.1.1

## 0.1.0

### Minor Changes

- [#187](https://github.com/citypaul/scenarist/pull/187) [`628061f`](https://github.com/citypaul/scenarist/commit/628061f9b0b00f37be03a8a91d4a906e33056776) Thanks [@citypaul](https://github.com/citypaul)! - Sync internal package versions and republish with OIDC

  Bumps internal packages to 0.1.0 to align with adapter package versions (0.1.x).
  Previous 0.0.2 publish failed due to OIDC not being configured on npm.

### Patch Changes

- Updated dependencies [[`628061f`](https://github.com/citypaul/scenarist/commit/628061f9b0b00f37be03a8a91d4a906e33056776)]:
  - @scenarist/core@0.1.0

## 0.0.2

### Patch Changes

- [#185](https://github.com/citypaul/scenarist/pull/185) [`e66d285`](https://github.com/citypaul/scenarist/commit/e66d285848ad9c3b58e72db0e653d6a41c37b9ba) Thanks [@citypaul](https://github.com/citypaul)! - Republish internal packages with actual code

  The 0.0.1 versions on npm are placeholder packages for OIDC trusted publishing setup.
  This release publishes the actual implementation code.

- Updated dependencies [[`e66d285`](https://github.com/citypaul/scenarist/commit/e66d285848ad9c3b58e72db0e653d6a41c37b9ba)]:
  - @scenarist/core@0.0.2

## 0.0.1

### Patch Changes

- [#182](https://github.com/citypaul/scenarist/pull/182) [`b31f998`](https://github.com/citypaul/scenarist/commit/b31f99820320d3d07e5503fc26c69897e98f6795) Thanks [@citypaul](https://github.com/citypaul)! - Make internal packages publishable to npm

  Previously, `@scenarist/core` and `@scenarist/msw-adapter` were marked as private, but they are dependencies of the public adapter packages. When users installed adapters from npm, these internal dependencies could not be resolved.

  This change makes both internal packages publishable so they will be available on npm as transitive dependencies.

- Updated dependencies [[`b31f998`](https://github.com/citypaul/scenarist/commit/b31f99820320d3d07e5503fc26c69897e98f6795)]:
  - @scenarist/core@0.0.1
