import { extractSectionBody } from "./parse.js";
import type { Diagnostic, EmergencyFrontmatter, Heading } from "./types.js";

const REQUIRED_CONTAINMENT_PLAYS = [
  "Isolate",
  "Cut ingress",
  "Revoke credentials",
] as const;

const NOT_APPLICABLE_RE = /^not\s+applicable:\s*(.+)$/i;

function hasHeading(headings: Heading[], level: number, text: string): boolean {
  return headings.some(
    (h) => h.level === level && h.text.toLowerCase() === text.toLowerCase(),
  );
}

function firstIndex(
  headings: Heading[],
  level: number,
  text: string,
): number {
  return headings.findIndex(
    (h) => h.level === level && h.text.toLowerCase() === text.toLowerCase(),
  );
}

function nextHeadingAfter(headings: Heading[], index: number): Heading | undefined {
  const current = headings[index];
  for (let i = index + 1; i < headings.length; i++) {
    if (headings[i].level <= current.level) {
      return headings[i];
    }
  }
  return undefined;
}

function validatePlayBody(
  file: string,
  content: string,
  headings: Heading[],
  playName: string,
): Diagnostic[] {
  const index = firstIndex(headings, 3, playName);
  if (index < 0) return [];

  const heading = headings[index];
  const next = nextHeadingAfter(headings, index);
  const body = extractSectionBody(content, heading, next);

  if (!body) {
    return [
      {
        severity: "error",
        file,
        message: `containment play "### ${playName}" must have a non-empty body of concrete steps or a "Not applicable:" reason`,
      },
    ];
  }

  const firstLine =
    body
      .split(/\r?\n/)
      .find((line) => line.trim().length > 0)
      ?.trim() ?? "";

  if (/^not\s+applicable:/i.test(firstLine)) {
    const naMatch = firstLine.match(NOT_APPLICABLE_RE);
    if (!naMatch || !naMatch[1].trim()) {
      return [
        {
          severity: "error",
          file,
          message: `containment play "### ${playName}" "Not applicable:" must include a reason`,
        },
      ];
    }
    return [];
  }

  return [];
}

export function validateHeadings(
  file: string,
  headings: Heading[],
  frontmatter: EmergencyFrontmatter | Record<string, unknown>,
  content = "",
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const level =
    typeof frontmatter.level === "number" ? frontmatter.level : undefined;

  const title = headings.find((h) => h.level === 1);
  if (!title) {
    diagnostics.push({
      severity: "error",
      file,
      message: "missing level-1 title heading (# ...)",
    });
  }

  const requiredH2: string[] = ["Triage", "Containment"];
  if (level !== undefined && level >= 2) {
    requiredH2.push("Restore");
  }
  if (frontmatter.failover === true) {
    requiredH2.push("Failover");
  }

  for (const name of requiredH2) {
    if (!hasHeading(headings, 2, name)) {
      diagnostics.push({
        severity: "error",
        file,
        message: `missing required heading "## ${name}"`,
      });
    }
  }

  // Order check among present required H2 headings
  const order = ["Triage", "Containment", "Restore", "Failover"];
  const present = order
    .map((name) => ({ name, index: firstIndex(headings, 2, name) }))
    .filter((item) => item.index >= 0);

  for (let i = 1; i < present.length; i++) {
    if (present[i].index < present[i - 1].index) {
      diagnostics.push({
        severity: "error",
        file,
        message: `heading "## ${present[i].name}" must appear after "## ${present[i - 1].name}"`,
      });
    }
  }

  if (hasHeading(headings, 2, "Containment")) {
    for (const play of REQUIRED_CONTAINMENT_PLAYS) {
      if (!hasHeading(headings, 3, play)) {
        diagnostics.push({
          severity: "error",
          file,
          message: `missing required containment play "### ${play}"`,
        });
      } else if (content) {
        diagnostics.push(...validatePlayBody(file, content, headings, play));
      }
    }
  }

  return diagnostics;
}
