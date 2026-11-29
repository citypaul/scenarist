import { describe, it, expect } from "vitest";
import fc from "fast-check";
import {
  InMemoryScenarioRegistry,
  InMemoryScenarioStore,
  createInMemorySequenceTracker,
  createResponseSelector,
  createScenarioManager,
} from "@scenarist/core";
import type { RepeatMode, ScenaristMock } from "@scenarist/core";
import { createDynamicRequestResolver } from "../src/handlers/dynamic-handler.js";
import { mockScenario } from "./factories.js";

/**
 * Model-based property test for sequence isolation (Issue #594).
 *
 * The model is deliberately naive: a sequence's next step depends only on how
 * many times THAT endpoint was requested by THAT test ID since its last
 * scenario switch. Any state shared between endpoints, scenarios or test IDs
 * makes the real system disagree with the model.
 */

const SCENARIO_IDS = ["default", "alternate"] as const;
type ScenarioId = (typeof SCENARIO_IDS)[number];

type Endpoint = {
  readonly scenarioId: ScenarioId;
  readonly stepCount: number;
  readonly repeat: RepeatMode;
  readonly unrelatedMocksBefore: number;
};

type Command =
  | {
      readonly type: "request";
      readonly testId: string;
      readonly endpointSeed: number;
    }
  | {
      readonly type: "switch";
      readonly testId: string;
      readonly scenarioId: ScenarioId;
    };

type Model = {
  readonly activeScenarios: ReadonlyMap<string, ScenarioId>;
  readonly calls: ReadonlyMap<string, ReadonlyMap<number, number>>;
  readonly outcomes: ReadonlyArray<string>;
};

const UNMATCHED = "unmatched";
const SWITCHED = "switched";

const endpointUrl = (endpointIndex: number) =>
  `https://api.example.com/endpoint-${endpointIndex}`;

const stepName = (endpointIndex: number, position: number) =>
  `endpoint-${endpointIndex}-step-${position}`;

const mocksFor = (
  scenarioId: ScenarioId,
  endpoints: ReadonlyArray<Endpoint>,
): Array<ScenaristMock> =>
  endpoints.flatMap((endpoint, endpointIndex): ReadonlyArray<ScenaristMock> => {
    if (endpoint.scenarioId !== scenarioId) {
      return [];
    }
    const unrelatedMocks = Array.from(
      { length: endpoint.unrelatedMocksBefore },
      (_, n): ScenaristMock => ({
        method: "GET",
        url: `https://api.example.com/unrelated-${endpointIndex}-${n}`,
        response: { status: 200 },
      }),
    );
    return [
      ...unrelatedMocks,
      {
        method: "GET",
        url: endpointUrl(endpointIndex),
        sequence: {
          responses: Array.from({ length: endpoint.stepCount }, (_, n) => ({
            status: 200,
            body: stepName(endpointIndex, n),
          })),
          repeat: endpoint.repeat,
        },
      },
    ];
  });

const endpointIndexFor = (
  command: Extract<Command, { type: "request" }>,
  endpoints: ReadonlyArray<Endpoint>,
) => command.endpointSeed % endpoints.length;

const expectedStep = (
  endpoint: Endpoint,
  endpointIndex: number,
  callsSoFar: number,
): string => {
  const positions = {
    last: Math.min(callsSoFar, endpoint.stepCount - 1),
    cycle: callsSoFar % endpoint.stepCount,
    none: callsSoFar,
  };
  const position = positions[endpoint.repeat];
  return position < endpoint.stepCount
    ? stepName(endpointIndex, position)
    : UNMATCHED;
};

const applyToModel =
  (endpoints: ReadonlyArray<Endpoint>) =>
  (model: Model, command: Command): Model => {
    if (command.type === "switch") {
      return {
        activeScenarios: new Map(model.activeScenarios).set(
          command.testId,
          command.scenarioId,
        ),
        calls: new Map(model.calls).set(
          command.testId,
          new Map<number, number>(),
        ),
        outcomes: [...model.outcomes, SWITCHED],
      };
    }

    const endpointIndex = endpointIndexFor(command, endpoints);
    const endpoint = endpoints.at(endpointIndex);
    const activeScenario = model.activeScenarios.get(command.testId);
    const reachable =
      endpoint !== undefined &&
      (endpoint.scenarioId === "default" ||
        endpoint.scenarioId === activeScenario);

    if (!reachable) {
      return { ...model, outcomes: [...model.outcomes, UNMATCHED] };
    }

    const callsForTest =
      model.calls.get(command.testId) ?? new Map<number, number>();
    const callsSoFar = callsForTest.get(endpointIndex) ?? 0;

    return {
      ...model,
      calls: new Map(model.calls).set(
        command.testId,
        new Map(callsForTest).set(endpointIndex, callsSoFar + 1),
      ),
      outcomes: [
        ...model.outcomes,
        expectedStep(endpoint, endpointIndex, callsSoFar),
      ],
    };
  };

const expectedOutcomes = (
  endpoints: ReadonlyArray<Endpoint>,
  commands: ReadonlyArray<Command>,
): ReadonlyArray<string> =>
  commands.reduce<Model>(applyToModel(endpoints), {
    activeScenarios: new Map(),
    calls: new Map(),
    outcomes: [],
  }).outcomes;

const observedOutcomes = async (
  endpoints: ReadonlyArray<Endpoint>,
  commands: ReadonlyArray<Command>,
): Promise<ReadonlyArray<unknown>> => {
  const sequenceTracker = createInMemorySequenceTracker();
  const manager = createScenarioManager({
    registry: new InMemoryScenarioRegistry(),
    store: new InMemoryScenarioStore(),
    sequenceTracker,
  });
  SCENARIO_IDS.forEach((id) =>
    manager.registerScenario(
      mockScenario({ id, mocks: mocksFor(id, endpoints) }),
    ),
  );

  const resolveRequest = createDynamicRequestResolver({
    getTestId: (request) => request.headers.get("x-scenarist-test-id") ?? "",
    getActiveScenario: (testId) => manager.getActiveScenario(testId),
    getScenarioDefinition: (scenarioId) => manager.getScenarioById(scenarioId),
    strictMode: true,
    responseSelector: createResponseSelector({ sequenceTracker }),
  });

  const observe = async (command: Command): Promise<unknown> => {
    if (command.type === "switch") {
      const result = manager.switchScenario(command.testId, command.scenarioId);
      return result.success ? SWITCHED : result.error.message;
    }

    const resolution = await resolveRequest(
      new Request(endpointUrl(endpointIndexFor(command, endpoints)), {
        headers: { "x-scenarist-test-id": command.testId },
      }),
    );
    return resolution.type === "unmatched"
      ? UNMATCHED
      : resolution.response.json();
  };

  return commands.reduce<Promise<ReadonlyArray<unknown>>>(
    async (outcomes, command) => [...(await outcomes), await observe(command)],
    Promise.resolve([]),
  );
};

const scenarioIdArbitrary = fc.constantFrom(...SCENARIO_IDS);

// Test IDs that are prefixes of one another and contain ":", the separator the
// in-memory tracker once used to join test ID, scenario ID and mock index.
const testIdArbitrary = fc.constantFrom(
  "t",
  "t:",
  "t:default",
  "t:default:0",
  "u",
);

const endpointArbitrary: fc.Arbitrary<Endpoint> = fc.record({
  scenarioId: scenarioIdArbitrary,
  stepCount: fc.integer({ min: 1, max: 3 }),
  repeat: fc.constantFrom("last", "cycle", "none"),
  unrelatedMocksBefore: fc.integer({ min: 0, max: 2 }),
});

const commandArbitrary: fc.Arbitrary<Command> = fc.oneof(
  {
    weight: 5,
    arbitrary: fc.record({
      type: fc.constant("request" as const),
      testId: testIdArbitrary,
      endpointSeed: fc.nat({ max: 3 }),
    }),
  },
  {
    weight: 1,
    arbitrary: fc.record({
      type: fc.constant("switch" as const),
      testId: testIdArbitrary,
      scenarioId: scenarioIdArbitrary,
    }),
  },
);

describe("Sequence isolation (property, Issue #594)", () => {
  it("PROPERTY: a sequence's next step depends only on earlier requests to that endpoint by that test ID since its last scenario switch", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(endpointArbitrary, { minLength: 1, maxLength: 4 }),
        fc.array(commandArbitrary, { maxLength: 30 }),
        async (endpoints, commands) => {
          expect(await observedOutcomes(endpoints, commands)).toEqual(
            expectedOutcomes(endpoints, commands),
          );
        },
      ),
      { numRuns: 300 },
    );
  });
});
