import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Diagnostic } from "./types.js";

const require = createRequire(import.meta.url);
const Ajv2020 = require("ajv/dist/2020.js");
const addFormats = require("ajv-formats");

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadSchema(): object {
  const candidates = [
    // Packaged copy next to the CLI (src or dist)
    join(__dirname, "../schema/emergency-0.1.json"),
    // Repository root when developing from packages/cli/src
    join(__dirname, "../../../schema/emergency-0.1.json"),
    // Repository root when running from packages/cli/dist
    join(__dirname, "../../../../schema/emergency-0.1.json"),
    join(process.cwd(), "schema/emergency-0.1.json"),
  ];

  for (const candidate of candidates) {
    try {
      return JSON.parse(readFileSync(candidate, "utf8")) as object;
    } catch {
      // try next
    }
  }

  throw new Error(
    "Unable to locate schema/emergency-0.1.json. Run from the emergency-spec repository root.",
  );
}

const ajv = new Ajv2020({
  allErrors: true,
  strict: false,
  allowUnionTypes: true,
});
addFormats(ajv);

const validateFn = ajv.compile(loadSchema());

interface AjvError {
  instancePath?: string;
  message?: string;
  params?: { missingProperty?: string };
}

export function validateFrontmatterSchema(
  file: string,
  frontmatter: unknown,
): Diagnostic[] {
  const ok = validateFn(frontmatter);
  if (ok) return [];

  return ((validateFn.errors ?? []) as AjvError[]).map((err) => {
    const path = err.instancePath
      ? err.instancePath.replace(/^\//, "").replace(/\//g, ".")
      : err.params?.missingProperty
        ? String(err.params.missingProperty)
        : undefined;

    return {
      severity: "error" as const,
      file,
      path,
      message: path
        ? `${path}: ${err.message ?? "invalid"}`
        : (err.message ?? "frontmatter schema validation failed"),
    };
  });
}
