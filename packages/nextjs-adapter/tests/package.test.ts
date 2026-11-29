import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import path from "node:path";
import ts from "typescript";

const PACKAGE_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

const CONSUMER_SOURCE = `
import type {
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
} from "@scenarist/nextjs-adapter";

export const match: ScenaristMatch = {
  headers: { "x-custom": "true" },
};

export const response: ScenaristResponse = {
  status: 200,
  body: { ok: true },
};

export const sequence: ScenaristSequence = {
  responses: [response],
  repeat: "last",
};

export const captureConfig: ScenaristCaptureConfig = {
  "cartItems[]": "body.item",
};

export const mock: ScenaristMock = {
  method: "GET",
  url: "https://api.example.com/user",
  match,
  response,
  captureState: captureConfig,
};

export const defaultScenario: ScenaristScenario = {
  id: "default",
  name: "Default Scenario",
  description: "Baseline mocks",
  mocks: [mock],
};

export const scenarios = {
  default: defaultScenario,
} as const satisfies ScenaristScenarios;

export const result: ScenaristResult<string, Error> = {
  success: true,
  data: "ok",
};

export const logLevel: LogLevel = "info";
export const logCategory: LogCategory = "scenario";
export const logFormat: LogFormat = "pretty";
export const logContext: LogContext = { testId: "test-1" };
export const loggerConfig: ConsoleLoggerConfig = {
  level: logLevel,
  format: logFormat,
};

export const acceptTypes = (
  _config: ScenaristConfig,
  _logger: Logger,
  _sequence: ScenaristSequence,
): void => {};
`;

type ConsumerCheckOptions = {
  readonly module: ts.ModuleKind;
  readonly moduleResolution: ts.ModuleResolutionKind;
};

const normalizeCompilerPath = (filePath: string): string =>
  filePath.replaceAll("\\", "/");

const compileConsumerSource = (options: ConsumerCheckOptions) => {
  const virtualFilePath = normalizeCompilerPath(
    path.join(PACKAGE_ROOT, "__root_export_consumer__.ts"),
  );
  const compilerOptions: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: false,
    target: ts.ScriptTarget.ES2022,
    types: [],
    module: options.module,
    moduleResolution: options.moduleResolution,
  };

  const baseHost = ts.createCompilerHost(compilerOptions);
  const host: ts.CompilerHost = {
    ...baseHost,
    fileExists: (fileName) =>
      normalizeCompilerPath(fileName) === virtualFilePath ||
      baseHost.fileExists(fileName),
    readFile: (fileName) =>
      normalizeCompilerPath(fileName) === virtualFilePath
        ? CONSUMER_SOURCE
        : baseHost.readFile(fileName),
    getSourceFile: (fileName, languageVersion, onError, shouldCreateNew) => {
      if (normalizeCompilerPath(fileName) === virtualFilePath) {
        return ts.createSourceFile(fileName, CONSUMER_SOURCE, languageVersion);
      }
      return baseHost.getSourceFile(
        fileName,
        languageVersion,
        onError,
        shouldCreateNew,
      );
    },
  };

  const program = ts.createProgram([virtualFilePath], compilerOptions, host);
  const diagnostics = ts
    .getPreEmitDiagnostics(program)
    .map((diagnostic) =>
      ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
    );
  const loadedFiles = program
    .getSourceFiles()
    .map((file) => normalizeCompilerPath(file.fileName));

  return { diagnostics, loadedFiles };
};

const collectRuntimeModuleSpecifiers = (
  filePath: string,
): ReadonlyArray<string> => {
  const sourceText = ts.sys.readFile(filePath);
  if (sourceText === undefined) {
    throw new Error(`Expected built entry point at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.ES2022,
    true,
  );

  return sourceFile.statements.flatMap((statement) => {
    if (
      ts.isImportDeclaration(statement) &&
      ts.isStringLiteral(statement.moduleSpecifier)
    ) {
      return [statement.moduleSpecifier.text];
    }
    if (
      ts.isExportDeclaration(statement) &&
      statement.moduleSpecifier &&
      ts.isStringLiteral(statement.moduleSpecifier)
    ) {
      return [statement.moduleSpecifier.text];
    }
    return [];
  });
};

describe("@scenarist/nextjs-adapter package exports", () => {
  it("resolves the root package entry point to dist/index.js with zero runtime exports", async () => {
    const resolvedUrl = import.meta.resolve("@scenarist/nextjs-adapter");
    const resolvedPath = fileURLToPath(resolvedUrl);

    expect(resolvedPath).toBe(path.join(PACKAGE_ROOT, "dist", "index.js"));

    const rootModule = await import("@scenarist/nextjs-adapter");
    expect(Object.keys(rootModule)).toEqual([]);
  });

  it("emits dist/index.js with zero runtime module imports for production safety", () => {
    const builtEntryPath = path.join(PACKAGE_ROOT, "dist", "index.js");

    expect(collectRuntimeModuleSpecifiers(builtEntryPath)).toEqual([]);
  });

  it("compiles documented root type imports with bundler resolution and skipLibCheck disabled", () => {
    const { diagnostics, loadedFiles } = compileConsumerSource({
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
    });

    expect(diagnostics).toEqual([]);
    expect(loadedFiles).toContain(
      normalizeCompilerPath(path.join(PACKAGE_ROOT, "dist", "index.d.ts")),
    );
    expect(
      loadedFiles.filter((file) => file.includes("/node_modules/next/")),
    ).toEqual([]);
  }, 15_000);

  it("compiles documented root type imports with nodenext resolution and skipLibCheck disabled", () => {
    const { diagnostics, loadedFiles } = compileConsumerSource({
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
    });

    expect(diagnostics).toEqual([]);
    expect(loadedFiles).toContain(
      normalizeCompilerPath(path.join(PACKAGE_ROOT, "dist", "index.d.ts")),
    );
    expect(
      loadedFiles.filter((file) => file.includes("/node_modules/next/")),
    ).toEqual([]);
  }, 15_000);

  it("preserves /app and /pages subpath exports", async () => {
    expect(
      fileURLToPath(import.meta.resolve("@scenarist/nextjs-adapter/app")),
    ).toBe(path.join(PACKAGE_ROOT, "dist", "app", "index.js"));
    expect(
      fileURLToPath(import.meta.resolve("@scenarist/nextjs-adapter/pages")),
    ).toBe(path.join(PACKAGE_ROOT, "dist", "pages", "index.js"));

    const appModule = await import("@scenarist/nextjs-adapter/app");
    const pagesModule = await import("@scenarist/nextjs-adapter/pages");

    expect(typeof appModule.createScenarist).toBe("function");
    expect(typeof pagesModule.createScenarist).toBe("function");
  });
});
