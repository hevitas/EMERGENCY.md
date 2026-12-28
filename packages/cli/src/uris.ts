import type { Diagnostic } from "./types.js";

const SLUG = "[a-z0-9]([a-z0-9-]*[a-z0-9])?";

const PATTERNS: RegExp[] = [
  new RegExp(`^repo://[^/#\\s]+/[^/#\\s]+/[^/#\\s]+(#[^\\s]+)?$`),
  new RegExp(`^service://${SLUG}$`),
  new RegExp(`^vendor://${SLUG}$`),
  new RegExp(`^datastore://${SLUG}/${SLUG}$`),
];

export function isValidDependencyUri(uri: string): boolean {
  return PATTERNS.some((pattern) => pattern.test(uri));
}

export function validateDependencyUris(
  file: string,
  dependencies: unknown,
): Diagnostic[] {
  if (dependencies === undefined) return [];
  if (!Array.isArray(dependencies)) {
    return [
      {
        severity: "error",
        file,
        path: "dependencies",
        message: "dependencies must be an array of URI strings",
      },
    ];
  }

  const diagnostics: Diagnostic[] = [];
  dependencies.forEach((uri, index) => {
    if (typeof uri !== "string" || uri.length === 0) {
      diagnostics.push({
        severity: "error",
        file,
        path: `dependencies[${index}]`,
        message: "dependency URI must be a non-empty string",
      });
      return;
    }
    if (!isValidDependencyUri(uri)) {
      diagnostics.push({
        severity: "error",
        file,
        path: `dependencies[${index}]`,
        message: `invalid dependency URI "${uri}". Expected repo://, service://, vendor://, or datastore://`,
      });
    }
  });

  return diagnostics;
}

export function isWorkflowRef(value: string): boolean {
  if (!value || value.trim().length === 0) return false;
  if (/^https?:\/\//i.test(value)) return true;
  // Repo-relative path: no scheme, no absolute Windows drive, no leading //
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return false;
  return !value.startsWith("//");
}

export function validateWorkflowRefs(
  file: string,
  workflows: unknown,
): Diagnostic[] {
  if (workflows === undefined) return [];
  if (!Array.isArray(workflows)) {
    return [
      {
        severity: "error",
        file,
        path: "recovery.workflows",
        message: "recovery.workflows must be an array of paths or URLs",
      },
    ];
  }

  const diagnostics: Diagnostic[] = [];
  workflows.forEach((ref, index) => {
    if (typeof ref !== "string" || !isWorkflowRef(ref)) {
      diagnostics.push({
        severity: "error",
        file,
        path: `recovery.workflows[${index}]`,
        message: `workflow reference must be a repo-relative path or URL, got ${JSON.stringify(ref)}`,
      });
    }
  });

  return diagnostics;
}
