export type EmergencyLevel = 1 | 2 | 3;

export type DataClass =
  | "public"
  | "internal"
  | "confidential"
  | "pii"
  | "credentials"
  | "payments"
  | "health";

export type ExerciseKind = "restore" | "failover" | "containment" | "tabletop";

export interface EmergencyFrontmatter {
  emergency: "0.1";
  id: string;
  level: EmergencyLevel;
  criticality: 1 | 2 | 3;
  data: {
    classes: DataClass[];
    note: string;
  };
  contacts: {
    oncall: string;
    channel: string;
    access?: string;
    directory?: string;
  };
  links?: {
    codeowners?: string;
    security?: string;
    catalog?: string;
  };
  reviewed?: string;
  rto?: string;
  rpo?: string | null;
  failover?: boolean;
  dependencies?: string[];
  last_tested?: {
    date: string;
    kind: ExerciseKind;
  };
  recovery?: {
    workflows: string[];
  };
}

export type DiagnosticSeverity = "error" | "warning";

export interface Diagnostic {
  severity: DiagnosticSeverity;
  file: string;
  message: string;
  path?: string;
}

export interface ParsedEmergencyFile {
  file: string;
  frontmatter: EmergencyFrontmatter | Record<string, unknown>;
  content: string;
  headings: Heading[];
}

export interface Heading {
  level: number;
  text: string;
  line: number;
}

export interface LintOptions {
  paths: string[];
  requireFile?: boolean;
  freshnessDays?: number;
  now?: Date;
}

export interface LintResult {
  files: string[];
  diagnostics: Diagnostic[];
  errorCount: number;
  warningCount: number;
}
