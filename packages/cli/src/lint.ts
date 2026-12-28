import path from "node:path";
import { discoverEmergencyFiles } from "./discover.js";
import { validateLastTested, validateReviewed } from "./freshness.js";
import { validateHeadings } from "./headings.js";
import { parseEmergencyFile } from "./parse.js";
import { validateFrontmatterSchema } from "./schema.js";
import type {
  Diagnostic,
  EmergencyFrontmatter,
  LintOptions,
  LintResult,
} from "./types.js";
import { validateDependencyUris, validateWorkflowRefs } from "./uris.js";

function relativePath(file: string): string {
  return path.relative(process.cwd(), file) || file;
}

function validateDuplicateIds(
  files: { file: string; id?: string }[],
): Diagnostic[] {
  const byId = new Map<string, string[]>();

  for (const item of files) {
    if (!item.id) continue;
    const list = byId.get(item.id) ?? [];
    list.push(item.file);
    byId.set(item.id, list);
  }

  const diagnostics: Diagnostic[] = [];
  for (const [id, locations] of byId) {
    if (locations.length < 2) continue;
    for (const file of locations) {
      diagnostics.push({
        severity: "error",
        file,
        path: "id",
        message: `duplicate id "${id}" also found in ${locations
          .filter((f) => f !== file)
          .map(relativePath)
          .join(", ")}`,
      });
    }
  }

  return diagnostics;
}

export async function lintEmergency(
  options: LintOptions,
): Promise<LintResult> {
  const paths = options.paths.length > 0 ? options.paths : ["."];
  const files = await discoverEmergencyFiles(paths);
  const diagnostics: Diagnostic[] = [];

  if (files.length === 0) {
    if (options.requireFile) {
      diagnostics.push({
        severity: "error",
        file: paths[0] ?? ".",
        message: "no EMERGENCY.md found (require-file is enabled)",
      });
    }

    return {
      files,
      diagnostics,
      errorCount: diagnostics.filter((d) => d.severity === "error").length,
      warningCount: diagnostics.filter((d) => d.severity === "warning")
        .length,
    };
  }

  const parsedIds: { file: string; id?: string }[] = [];

  for (const file of files) {
    let parsed;
    try {
      parsed = await parseEmergencyFile(file);
    } catch (err) {
      diagnostics.push({
        severity: "error",
        file,
        message: `failed to parse: ${err instanceof Error ? err.message : String(err)}`,
      });
      continue;
    }

    const fm = parsed.frontmatter;
    const id = typeof fm.id === "string" ? fm.id : undefined;
    parsedIds.push({ file, id });

    diagnostics.push(...validateFrontmatterSchema(file, fm));
    diagnostics.push(
      ...validateHeadings(
        file,
        parsed.headings,
        fm as EmergencyFrontmatter | Record<string, unknown>,
        parsed.content,
      ),
    );
    diagnostics.push(...validateDependencyUris(file, fm.dependencies));
    diagnostics.push(
      ...validateWorkflowRefs(
        file,
        (fm.recovery as { workflows?: unknown } | undefined)?.workflows,
      ),
    );
    diagnostics.push(
      ...validateLastTested(file, fm, {
        freshnessDays: options.freshnessDays,
        now: options.now,
      }),
    );
    diagnostics.push(
      ...validateReviewed(file, fm, {
        freshnessDays: options.freshnessDays,
        now: options.now,
      }),
    );
  }

  diagnostics.push(...validateDuplicateIds(parsedIds));

  return {
    files,
    diagnostics,
    errorCount: diagnostics.filter((d) => d.severity === "error").length,
    warningCount: diagnostics.filter((d) => d.severity === "warning").length,
  };
}

export function formatDiagnostics(diagnostics: Diagnostic[]): string {
  return diagnostics
    .map((d) => {
      const where = d.path ? `${relativePath(d.file)}:${d.path}` : relativePath(d.file);
      return `${d.severity === "error" ? "error" : "warning"}: ${where}: ${d.message}`;
    })
    .join("\n");
}
