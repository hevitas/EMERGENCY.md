import type { Diagnostic, EmergencyFrontmatter } from "./types.js";

const DEFAULT_FRESHNESS_DAYS = 365;

const REVIEW_CHECKLIST = [
  "data classes and note",
  "criticality",
  "containment steps, including any Not applicable: reasons",
  "on-call role, channel, and access note if declared",
  "shutdown impact stated in Triage",
  "dependencies, RTO, RPO, and failover, if declared",
].join("; ");

function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function staleSeverity(
  level: number | undefined,
): "error" | "warning" | null {
  if (level === 3) return "error";
  // Level 1 (if present) and Level 2: warn
  return "warning";
}

function validateDateField(
  file: string,
  path: string,
  value: string,
  level: number | undefined,
  options: { freshnessDays: number; now: Date },
  staleExtra?: string,
): Diagnostic[] {
  const parsed = parseDateOnly(value);
  if (!parsed) {
    return [
      {
        severity: "error",
        file,
        path,
        message: `invalid ${path} "${value}"; expected YYYY-MM-DD`,
      },
    ];
  }

  const ageMs = options.now.getTime() - parsed.getTime();
  const ageDays = ageMs / (24 * 60 * 60 * 1000);

  if (ageDays < 0) {
    return [
      {
        severity: "error",
        file,
        path,
        message: `${path} "${value}" is in the future`,
      },
    ];
  }

  if (ageDays <= options.freshnessDays) {
    return [];
  }

  const severity = staleSeverity(level);
  if (!severity) return [];

  let message = `${path} "${value}" is older than ${options.freshnessDays} days`;
  if (staleExtra) {
    message = `${message}. Re-check: ${staleExtra}`;
  }

  return [{ severity, file, path, message }];
}

export function validateLastTested(
  file: string,
  frontmatter: EmergencyFrontmatter | Record<string, unknown>,
  options: { freshnessDays?: number; now?: Date } = {},
): Diagnostic[] {
  const lastTested = frontmatter.last_tested as
    | EmergencyFrontmatter["last_tested"]
    | undefined;
  const level =
    typeof frontmatter.level === "number" ? frontmatter.level : undefined;

  if (!lastTested) {
    return [];
  }

  if (
    typeof lastTested !== "object" ||
    lastTested === null ||
    typeof lastTested.date !== "string"
  ) {
    return [];
  }

  return validateDateField(file, "last_tested.date", lastTested.date, level, {
    freshnessDays: options.freshnessDays ?? DEFAULT_FRESHNESS_DAYS,
    now: options.now ?? new Date(),
  });
}

export function validateReviewed(
  file: string,
  frontmatter: EmergencyFrontmatter | Record<string, unknown>,
  options: { freshnessDays?: number; now?: Date } = {},
): Diagnostic[] {
  const reviewed = frontmatter.reviewed;
  const level =
    typeof frontmatter.level === "number" ? frontmatter.level : undefined;

  if (reviewed === undefined) {
    return [];
  }

  if (typeof reviewed !== "string") {
    return [
      {
        severity: "error",
        file,
        path: "reviewed",
        message: "reviewed must be a YYYY-MM-DD date string",
      },
    ];
  }

  return validateDateField(
    file,
    "reviewed",
    reviewed,
    level,
    {
      freshnessDays: options.freshnessDays ?? DEFAULT_FRESHNESS_DAYS,
      now: options.now ?? new Date(),
    },
    REVIEW_CHECKLIST,
  );
}

export { DEFAULT_FRESHNESS_DAYS, REVIEW_CHECKLIST };
