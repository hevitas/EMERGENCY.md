# Handover

End every run with a clear summary. Lint success is structural only; it is not operational readiness.

## Required sections

### Outcome

- Omit recommendation, new draft(s), proposed edits, or incomplete draft (explicitly labelled)

### Documentation units

For each unit considered:

- Path and `id` (or why omitted)
- Maturity level chosen and why

### Evidence summary

Separate lists:

- **Observed** — from the repository
- **Human-confirmed** — from the developer
- **Inferred** — what was inferred and whether it entered the document
- **Unknown** — remaining gaps, especially anything that still blocks Level 2+

### Validation

- Lint command used, or explicit skip with how to run later
- Error and warning counts, plus unresolved human gaps

### Untested procedures

List containment, restore, and failover steps that have not been exercised. Say so even when the document is structurally valid.

### Next actions for the developer

Concrete follow-ups only, for example:

- Confirm missing contacts
- Schedule a containment tabletop
- Add Level 2 restore once backups and RTO/RPO are known
- Install or run `emergency lint` if validation was skipped
