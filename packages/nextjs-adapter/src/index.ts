/**
 * Next.js adapter for Scenarist.
 *
 * Provides MSW-based scenario management for Next.js applications (App Router and Pages Router).
 *
 * For App Router setup, helpers, and loggers, import from `@scenarist/nextjs-adapter/app`.
 * For Pages Router setup, helpers, and loggers, import from `@scenarist/nextjs-adapter/pages`.
 *
 * Shared, router-agnostic Scenarist types are re-exported from the root entry point
 * with zero runtime imports so production bundles remain unaffected.
 *
 * @module @scenarist/nextjs-adapter
 *
 * @example
 * ```typescript
 * // Defining scenarios (router-agnostic)
 * import type { ScenaristScenario, ScenaristScenarios } from '@scenarist/nextjs-adapter';
 *
 * export const defaultScenario: ScenaristScenario = {
 *   id: 'default',
 *   name: 'Default Scenario',
 *   description: 'Baseline mocks',
 *   mocks: [
 *     {
 *       method: 'GET',
 *       url: 'https://api.example.com/user',
 *       response: { status: 200, body: { name: 'Default User' } },
 *     },
 *   ],
 * };
 *
 * export const scenarios = {
 *   default: defaultScenario,
 * } as const satisfies ScenaristScenarios;
 * ```
 */

export type {
  ScenaristScenario,
  ScenaristMock,
  ScenaristResponse,
  ScenaristSequence,
  ScenaristMatch,
  ScenaristCaptureConfig,
  ScenaristScenarios,
  ScenaristConfig,
  ScenaristResult,
  Logger,
  LogLevel,
  LogCategory,
  LogContext,
  ConsoleLoggerConfig,
  LogFormat,
} from "@scenarist/core";
