---
"@scenarist/core": patch
"@scenarist/msw-adapter": patch
---

Sequences on different endpoints no longer share one position. Each sequence mock now advances only when a request is served by that mock.

Previously a sequence's position was keyed by the mock's place among the mocks that matched the request's URL and method, so every endpoint with a single sequence mock used the same counter per test ID and scenario. Calling one endpoint could:

- skip steps in another endpoint's sequence,
- return a 500 `HANDLER_ERROR` when the shared position ran past the end of a shorter sequence,
- report `SEQUENCE_EXHAUSTED` for a `repeat: 'none'` sequence that had never been called.

Positions are now keyed by the mock's scenario and its index in that scenario's `mocks` array. The `mock_selected` and `mock_match_evaluated` logs now identify a mock the same way: `mockScenarioId` is the scenario that defines it and `mockIndex` is its index in that scenario's `mocks` array. `mockScenarioId` can differ from the log's `scenarioId`, which is the active scenario, because default-scenario mocks are candidates while another scenario is active. The "Mock has neither response nor sequence field" error reports the defining scenario too.

A conditional `repeat: 'none'` sequence in the default scenario is now exhausted after one pass when `default` is also the explicitly active scenario. Previously it was served twice.

Switching scenario for one test ID no longer resets sequences of another test ID that starts with the same characters followed by a colon (for example `checkout` and `checkout:retry`).

If you call `ResponseSelector.selectResponse` from your own adapter, each `ScenaristMockWithParams` now requires `scenarioId` and `mockIndex`: the scenario that defines the mock and the mock's index in that scenario's `mocks` array.
