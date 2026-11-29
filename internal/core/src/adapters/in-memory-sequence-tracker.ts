import type {
  SequenceTracker,
  SequencePosition,
} from "../ports/driven/sequence-tracker.js";

/**
 * In-memory implementation of SequenceTracker.
 *
 * Tracks sequence positions using a Map in memory.
 * Suitable for single-process testing scenarios.
 *
 * For distributed testing across multiple processes, use a Redis-based
 * implementation instead.
 */
export class InMemorySequenceTracker implements SequenceTracker {
  private readonly positionsByTestId: Map<
    string,
    Map<string, SequencePosition>
  >;

  constructor() {
    this.positionsByTestId = new Map();
  }

  /**
   * Generate key for tracking a mock's sequence position within one test ID.
   * Format: `${scenarioId}:${mockIndex}`
   *
   * Test IDs are a separate map level, never a key prefix, so resetting one
   * test ID cannot touch another whose ID starts with the same characters.
   */
  private getKey(scenarioId: string, mockIndex: number): string {
    return `${scenarioId}:${mockIndex}`;
  }

  getPosition(
    testId: string,
    scenarioId: string,
    mockIndex: number,
  ): SequencePosition {
    const existing = this.positionsByTestId
      .get(testId)
      ?.get(this.getKey(scenarioId, mockIndex));

    // If no position exists yet, start at 0
    if (!existing) {
      return { position: 0, exhausted: false };
    }

    return existing;
  }

  advance(
    testId: string,
    scenarioId: string,
    mockIndex: number,
    totalResponses: number,
    repeatMode: "last" | "cycle" | "none",
  ): void {
    const key = this.getKey(scenarioId, mockIndex);
    const current = this.getPosition(testId, scenarioId, mockIndex);
    const positions =
      this.positionsByTestId.get(testId) ?? new Map<string, SequencePosition>();
    this.positionsByTestId.set(testId, positions);

    const nextPosition = current.position + 1;

    // Handle different repeat modes
    if (nextPosition >= totalResponses) {
      switch (repeatMode) {
        case "last":
          // Stay at last position (don't increment beyond last)
          positions.set(key, {
            position: totalResponses - 1,
            exhausted: false,
          });
          break;

        case "cycle":
          // Wrap back to first position
          positions.set(key, {
            position: 0,
            exhausted: false,
          });
          break;

        case "none":
          // Mark as exhausted
          positions.set(key, {
            position: totalResponses,
            exhausted: true,
          });
          break;
      }
    } else {
      // Normal advancement (not at end yet)
      positions.set(key, {
        position: nextPosition,
        exhausted: false,
      });
    }
  }

  reset(testId: string): void {
    this.positionsByTestId.delete(testId);
  }
}

/**
 * Create an in-memory sequence tracker.
 * Factory function following the pattern established for other domain services.
 */
export const createInMemorySequenceTracker = (): SequenceTracker => {
  return new InMemorySequenceTracker();
};
