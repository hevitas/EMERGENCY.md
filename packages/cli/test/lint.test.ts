import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { REVIEW_CHECKLIST } from "../src/freshness.js";
import { lintEmergency } from "../src/lint.js";
import { isValidDependencyUri } from "../src/uris.js";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);

describe("dependency URI grammar", () => {
  it("accepts valid URIs", () => {
    assert.equal(isValidDependencyUri("repo://github.com/acme/payments"), true);
    assert.equal(
      isValidDependencyUri("repo://github.com/acme/platform#services/payments"),
      true,
    );
    assert.equal(isValidDependencyUri("service://payments-api"), true);
    assert.equal(isValidDependencyUri("vendor://stripe"), true);
    assert.equal(isValidDependencyUri("datastore://postgres/payments"), true);
  });

  it("rejects invalid URIs", () => {
    assert.equal(isValidDependencyUri("http://example.com"), false);
    assert.equal(isValidDependencyUri("repo://acme/payments"), false);
    assert.equal(isValidDependencyUri("service://Payments"), false);
    assert.equal(isValidDependencyUri("vendor://"), false);
  });
});

describe("lintEmergency", () => {
  it("passes all valid examples", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "examples")],
      now: new Date("2026-12-27T00:00:00.000Z"),
    });

    assert.equal(result.errorCount, 0, formatErrors(result));
    assert.ok(result.files.length >= 7);
  });

  it("accepts Not applicable containment plays", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "examples/level1-worker")],
      now: new Date("2026-12-27T00:00:00.000Z"),
    });

    assert.equal(result.errorCount, 0, formatErrors(result));
    assert.equal(result.files.length, 1);
  });

  it("fails bad schema fixture", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "fixtures/invalid/bad-schema")],
    });

    assert.ok(result.errorCount > 0);
    assert.ok(
      result.diagnostics.some((d) => d.message.toLowerCase().includes("id")),
    );
  });

  it("fails missing containment plays", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "fixtures/invalid/missing-containment")],
    });

    assert.ok(result.errorCount >= 3);
    assert.ok(
      result.diagnostics.some((d) => d.message.includes("### Isolate")),
    );
    assert.ok(
      result.diagnostics.some((d) => d.message.includes("### Cut ingress")),
    );
    assert.ok(
      result.diagnostics.some((d) =>
        d.message.includes("### Revoke credentials"),
      ),
    );
  });

  it("fails empty containment play body", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "fixtures/invalid/empty-play")],
    });

    assert.ok(result.errorCount > 0);
    assert.ok(
      result.diagnostics.some(
        (d) =>
          d.message.includes("### Cut ingress") &&
          d.message.includes("non-empty body"),
      ),
    );
  });

  it("fails Not applicable without a reason", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "fixtures/invalid/na-no-reason")],
    });

    assert.ok(result.errorCount > 0);
    assert.ok(
      result.diagnostics.some(
        (d) =>
          d.message.includes("### Cut ingress") &&
          d.message.includes("must include a reason"),
      ),
    );
  });

  it("fails duplicate ids in one tree", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "fixtures/invalid/duplicate-ids")],
    });

    assert.ok(result.errorCount >= 2);
    assert.ok(
      result.diagnostics.some((d) => d.message.includes("duplicate id")),
    );
  });

  it("fails stale last_tested and reviewed at level 3", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "fixtures/invalid/stale-level3")],
      now: new Date("2026-12-27T00:00:00.000Z"),
    });

    assert.ok(result.errorCount > 0);
    assert.ok(
      result.diagnostics.some(
        (d) =>
          d.severity === "error" &&
          d.path === "last_tested.date" &&
          d.message.includes("older than"),
      ),
    );
    assert.ok(
      result.diagnostics.some(
        (d) =>
          d.severity === "error" &&
          d.path === "reviewed" &&
          d.message.includes("older than") &&
          d.message.includes("Re-check:") &&
          d.message.includes("criticality"),
      ),
    );
    assert.ok(
      result.diagnostics.some(
        (d) => d.path === "reviewed" && d.message.includes(REVIEW_CHECKLIST.split("; ")[0]),
      ),
    );
  });

  it("warns on stale last_tested and reviewed at level 2", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "examples/level2-restore")],
      now: new Date("2028-12-27T00:00:00.000Z"),
    });

    assert.equal(result.errorCount, 0, formatErrors(result));
    assert.ok(
      result.diagnostics.some(
        (d) =>
          d.severity === "warning" &&
          d.path === "last_tested.date",
      ),
    );
    assert.ok(
      result.diagnostics.some(
        (d) =>
          d.severity === "warning" &&
          d.path === "reviewed" &&
          d.message.includes("Re-check:"),
      ),
    );
  });

  it("does not fail when no file is present", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "schema")],
    });

    assert.equal(result.files.length, 0);
    assert.equal(result.errorCount, 0);
  });

  it("fails when requireFile is set and none found", async () => {
    const result = await lintEmergency({
      paths: [path.join(repoRoot, "schema")],
      requireFile: true,
    });

    assert.equal(result.errorCount, 1);
    assert.ok(
      result.diagnostics.some((d) => d.message.includes("EMERGENCY.md")),
    );
  });
});

function formatErrors(result: {
  diagnostics: { severity: string; message: string; file: string }[];
}): string {
  return result.diagnostics
    .filter((d) => d.severity === "error")
    .map((d) => `${d.file}: ${d.message}`)
    .join("\n");
}
