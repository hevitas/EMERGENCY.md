import { readFile } from "node:fs/promises";
import matter from "gray-matter";
import type { Heading, ParsedEmergencyFile } from "./types.js";

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*$/;

export function extractHeadings(content: string): Heading[] {
  const headings: Heading[] = [];
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(HEADING_RE);
    if (!match) continue;
    headings.push({
      level: match[1].length,
      text: match[2].trim(),
      line: i + 1,
    });
  }

  return headings;
}

/** Return body text between a heading and the next heading of equal or higher level. */
export function extractSectionBody(
  content: string,
  heading: Heading,
  nextHeading?: Heading,
): string {
  const lines = content.split(/\r?\n/);
  const start = heading.line; // 1-indexed heading line; body starts after
  const end = nextHeading ? nextHeading.line - 1 : lines.length;
  return lines.slice(start, end).join("\n").trim();
}

/** YAML parsers often coerce YYYY-MM-DD into Date; keep schema strings. */
export function normalizeFrontmatter(
  data: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...data };

  if (out.reviewed instanceof Date && !Number.isNaN(out.reviewed.getTime())) {
    out.reviewed = out.reviewed.toISOString().slice(0, 10);
  }

  const lastTested = out.last_tested;
  if (lastTested && typeof lastTested === "object" && lastTested !== null) {
    const lt = { ...(lastTested as Record<string, unknown>) };
    if (lt.date instanceof Date && !Number.isNaN(lt.date.getTime())) {
      lt.date = lt.date.toISOString().slice(0, 10);
    }
    out.last_tested = lt;
  }

  return out;
}

export async function parseEmergencyFile(
  file: string,
): Promise<ParsedEmergencyFile> {
  const raw = await readFile(file, "utf8");
  const parsed = matter(raw);
  const frontmatter = normalizeFrontmatter(
    (parsed.data ?? {}) as Record<string, unknown>,
  );

  return {
    file,
    frontmatter,
    content: parsed.content,
    headings: extractHeadings(parsed.content),
  };
}
