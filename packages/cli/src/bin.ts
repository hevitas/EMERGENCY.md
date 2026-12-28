#!/usr/bin/env node
import { formatDiagnostics, lintEmergency } from "./lint.js";

function printHelp(): void {
  console.log(`emergency — Containment and Recovery Spec v0.1 linter

Usage:
  emergency lint [paths...] [options]

Options:
  --require-file          Fail when no EMERGENCY.md is found
  --freshness-days <n>    Staleness window for reviewed and last_tested (default: 365)
  --help, -h              Show this help

Exit codes:
  0  No errors (warnings may still be printed)
  1  One or more errors
  2  Invalid CLI usage
`);
}

function parseArgs(argv: string[]): {
  command?: string;
  paths: string[];
  requireFile: boolean;
  freshnessDays?: number;
  help: boolean;
} {
  const args = [...argv];
  const command = args.shift();
  const paths: string[] = [];
  let requireFile = false;
  let freshnessDays: number | undefined;
  let help = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--help" || arg === "-h") {
      help = true;
      continue;
    }
    if (arg === "--require-file") {
      requireFile = true;
      continue;
    }
    if (arg === "--freshness-days") {
      const value = args[++i];
      const parsed = Number(value);
      if (!value || !Number.isFinite(parsed) || parsed <= 0) {
        throw new Error("--freshness-days requires a positive number");
      }
      freshnessDays = parsed;
      continue;
    }
    if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    }
    paths.push(arg);
  }

  return { command, paths, requireFile, freshnessDays, help };
}

async function main(): Promise<void> {
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(2);
  }

  if (parsed.help || !parsed.command) {
    printHelp();
    process.exit(parsed.help ? 0 : 2);
  }

  if (parsed.command !== "lint") {
    console.error(`unknown command: ${parsed.command}`);
    printHelp();
    process.exit(2);
  }

  const result = await lintEmergency({
    paths: parsed.paths,
    requireFile: parsed.requireFile,
    freshnessDays: parsed.freshnessDays,
  });

  if (result.diagnostics.length > 0) {
    console.error(formatDiagnostics(result.diagnostics));
  }

  const fileLabel =
    result.files.length === 1
      ? "1 file"
      : `${result.files.length} files`;
  const summary = `Checked ${fileLabel}: ${result.errorCount} error(s), ${result.warningCount} warning(s)`;

  if (result.errorCount > 0) {
    console.error(summary);
    process.exit(1);
  }

  console.log(summary);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(2);
});
