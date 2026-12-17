import assert from "node:assert/strict";
import test from "node:test";
import {
  ALLOWED_LICENSES,
  findDisallowedPackages,
  isLicenseAllowed,
} from "./check-licenses.mjs";

test("allows single SPDX licenses on the allowlist", () => {
  assert.equal(
    isLicenseAllowed({ license: "MIT", allowedLicenses: ALLOWED_LICENSES }),
    true,
  );
  assert.equal(
    isLicenseAllowed({
      license: "BSD-2-Clause",
      allowedLicenses: ALLOWED_LICENSES,
    }),
    true,
  );
});

test("rejects licenses not on the allowlist", () => {
  assert.equal(
    isLicenseAllowed({
      license: "GPL-3.0-only",
      allowedLicenses: ALLOWED_LICENSES,
    }),
    false,
  );
  assert.equal(
    isLicenseAllowed({
      license: "Unknown",
      allowedLicenses: ALLOWED_LICENSES,
    }),
    false,
  );
});

test("allows OR expressions when at least one option is allowed", () => {
  assert.equal(
    isLicenseAllowed({
      license: "(GPL-3.0-only OR MIT)",
      allowedLicenses: ALLOWED_LICENSES,
    }),
    true,
  );
  assert.equal(
    isLicenseAllowed({
      license: "MIT OR Apache-2.0",
      allowedLicenses: ALLOWED_LICENSES,
    }),
    true,
  );
  assert.equal(
    isLicenseAllowed({
      license: "(GPL-3.0-only OR AGPL-3.0-only)",
      allowedLicenses: ALLOWED_LICENSES,
    }),
    false,
  );
});

test("requires every term in AND expressions to be allowed", () => {
  assert.equal(
    isLicenseAllowed({
      license: "(MIT AND BSD-3-Clause)",
      allowedLicenses: ALLOWED_LICENSES,
    }),
    true,
  );
  assert.equal(
    isLicenseAllowed({
      license: "(MIT AND GPL-3.0-only)",
      allowedLicenses: ALLOWED_LICENSES,
    }),
    false,
  );
});

test("collects disallowed packages from pnpm licenses list JSON output", () => {
  const report = {
    MIT: [{ name: "zod", versions: ["4.6.7"] }],
    "GPL-3.0-only": [{ name: "copyleft-pkg", versions: ["1.0.0"] }],
  };

  const violations = findDisallowedPackages({
    report,
    allowedLicenses: ALLOWED_LICENSES,
  });

  assert.deepEqual(violations, [
    { name: "copyleft-pkg", versions: ["1.0.0"], license: "GPL-3.0-only" },
  ]);
});
