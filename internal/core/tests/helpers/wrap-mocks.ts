import type {
  ScenaristMock,
  ScenaristMockWithParams,
} from "../../src/types/index.js";

/**
 * Helper to wrap mocks in ScenaristMockWithParams format.
 * The ResponseSelector expects mocks with extracted path params,
 * but tests that don't use path params can use this to wrap with empty params.
 * Treats the given mocks as the whole of one scenario's `mocks` array.
 */
export const wrapMocks = (
  mocks: ReadonlyArray<ScenaristMock>,
): ReadonlyArray<ScenaristMockWithParams> => {
  return mocks.map((mock, mockIndex) => ({
    mock,
    params: {},
    scenarioId: "wrapped-scenario",
    mockIndex,
  }));
};
