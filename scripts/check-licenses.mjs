import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const ALLOWED_LICENSES = new Set([
  "MIT",
  "Apache-2.0",
  "ISC",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "0BSD",
  "CC0-1.0",
  "CC-BY-3.0",
  "CC-BY-4.0",
  "Unlicense",
  "Python-2.0",
  "BlueOak-1.0.0",
  "MPL-2.0",
]);

const stripOuterParens = (expression) => {
  const trimmed = expression.trim();
  if (trimmed.startsWith("(") && trimmed.endsWith(")")) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
};

export const isLicenseAllowed = ({ license, allowedLicenses }) => {
  const normalized = stripOuterParens(license);
  if (allowedLicenses.has(normalized)) {
    return true;
  }

  if (normalized.includes(" OR ")) {
    return normalized
      .split(" OR ")
      .some((part) => isLicenseAllowed({ license: part, allowedLicenses }));
  }

  if (normalized.includes(" AND ")) {
    return normalized
      .split(" AND ")
      .every((part) => isLicenseAllowed({ license: part, allowedLicenses }));
  }

  return false;
};

export const findDisallowedPackages = ({ report, allowedLicenses }) =>
  Object.entries(report).flatMap(([license, packages]) =>
    isLicenseAllowed({ license, allowedLicenses })
      ? []
      : packages.map((pkg) => ({
          name: pkg.name,
          versions: pkg.versions,
          license,
        })),
  );

const readPnpmLicenses = (args) => {
  const output = execFileSync("pnpm", ["licenses", "list", "--json", ...args], {
    encoding: "utf8",
  });
  return JSON.parse(output);
};

const checkScope = ({ label, args }) => {
  const report = readPnpmLicenses(args);
  const violations = findDisallowedPackages({
    report,
    allowedLicenses: ALLOWED_LICENSES,
  });

  const summary = Object.entries(report)
    .map(([license, packages]) => `${license}: ${packages.length}`)
    .join(", ");
  console.log(`[license:check] ${label} (${summary})`);

  return violations;
};

const runCli = () => {
  const scopes = [
    { label: "root", args: [] },
    {
      label: "published packages",
      args: ["--prod", "--filter=./packages/*", "--filter=./internal/*"],
    },
  ];

  const violations = scopes.flatMap((scope) => checkScope(scope));

  if (violations.length > 0) {
    console.error("Disallowed licenses found:");
    for (const violation of violations) {
      console.error(
        `  - ${violation.name}@${violation.versions.join(",")} (${violation.license})`,
      );
    }
    process.exitCode = 1;
  }
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  runCli();
}
