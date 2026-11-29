import type {
  ScenaristMockWithParams,
  ScenaristResponse,
  HttpRequestContext,
  ScenaristResult,
} from "../../types/index.js";
import { ScenaristError } from "../../types/errors.js";

/**
 * Error type for response selection failures.
 * @deprecated Use ScenaristError with ErrorCodes.NO_MOCK_FOUND instead
 */
export class ResponseSelectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResponseSelectionError";
  }
}

/**
 * Secondary port for response selection.
 * Determines which mock response to return based on request content.
 *
 * Phase 1 (Current): Stateless matching on body/headers/query
 * Phase 2 (Future): Sequence tracking (first call, second call, etc.)
 * Phase 3 (Future): Stateful responses (increment counters, etc.)
 *
 * The interface is defined as a port to allow:
 * - Default implementation: Stateless content matching (createResponseSelector)
 * - Sequence-aware implementation: Track call counts per mock
 * - State-aware implementation: Maintain state across requests
 * - Test doubles: Mock response selection for adapter tests
 */
export interface ResponseSelector {
  /**
   * Select a response from candidate mocks based on request content.
   *
   * @param testId - Test ID for sequence/state tracking
   * @param scenarioId - Active scenario ID, used as log context
   * @param context - Request context (method, url, body, headers, query)
   * @param mocks - Candidate mocks with extracted params (already filtered by URL/method).
   *   Each candidate must carry the scenario that defines it and its index in
   *   that scenario's unfiltered mocks array; sequence positions are keyed by
   *   that identity, not by the candidate's place in this list.
   * @returns ScenaristResult with selected ScenaristResponse or error if no match found
   */
  selectResponse(
    testId: string,
    scenarioId: string,
    context: HttpRequestContext,
    mocks: ReadonlyArray<ScenaristMockWithParams>,
  ): ScenaristResult<ScenaristResponse, ScenaristError>;
}
