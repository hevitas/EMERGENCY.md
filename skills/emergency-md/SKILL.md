---
name: emergency-md
description: >-
  Draft, review, or update EMERGENCY.md containment and recovery documents for
  deployables or production-state repositories. Use when the user asks for
  /emergency-md, EMERGENCY.md, containment and recovery docs, or an emergency
  runbook for a service.
license: Apache-2.0
metadata:
  author: hevitas
  version: "0.1"
---

# emergency-md

Guide the developer through creating or updating `EMERGENCY.md` files that conform to Containment and Recovery Spec v0.1.

This skill drafts documentation. It does not respond to incidents, modify infrastructure, or execute containment, restore, or failover.

## Authorities

Do not restate or invent the spec. Read these when needed:

1. Spec resolution (stop if none can be read):
   - Local `SPEC.md` in this repository, if present
   - A local clone path the developer provides
   - `https://raw.githubusercontent.com/hevitas/EMERGENCY.md/main/SPEC.md`
2. Frontmatter contract: `schema/emergency-0.1.json` next to the spec, or the same path under the resolved clone
3. Shape reference only: `examples/` in the spec repository — never copy their hostnames, contacts, or operational details into a real document

## Safety

- Read source, manifests, CI, and docs.
- Do not open `.env`, credential files, private keys, kubeconfig secrets, or Terraform state (`*.tfstate`, `*.tfstate.backup`). If state files exist, record that they exist; do not read contents.
- Do not run production, cloud, cluster, or Terraform apply/plan against real backends.
- Do not execute containment, restore, or failover.
- Do not invent on-call URLs, channels, criticality, RTO/RPO, restore steps, or `last_tested` / `reviewed` dates.
- Prefer Level 1. Emit Level 2 or 3 only when every required field for that level is observed or human-confirmed.

## Workflow

Track progress:

```
- [ ] 1. Resolve spec
- [ ] 2. Classify repository and find existing docs
- [ ] 3. Propose documentation units; confirm with developer
- [ ] 4. Collect evidence ledger
- [ ] 5. Interview for unknowns only
- [ ] 6. Draft or propose edits
- [ ] 7. Lint
- [ ] 8. Handover
```

### 1. Resolve spec

Load the normative spec using the Authorities order above. If the spec cannot be read, stop and ask for a local path.

### 2. Classify and find existing docs

Classify the git root in scope: library/docs-only, single deployable, monolith, monorepo, Terraform/OpenTofu state owner, Kubernetes app vs cluster-ops, serverless, or a combination.

Search for existing `EMERGENCY.md`, runbooks, `SECURITY.md`, `CODEOWNERS`, and service catalog links.

If this repository is the Containment and Recovery Spec / `emergency` tooling repo itself (has `SPEC.md`, `packages/cli`, and example `EMERGENCY.md` files under `examples/`), recommend omit: it is documentation and tooling, not a production deployable.

Load [references/discovery.md](references/discovery.md) for architecture-specific rules.

### 3. Propose units; confirm before writing

Propose zero or more documentation units from the spec location table. Present each candidate path, candidate `id`, and why it is or is not a deployable or state owner.

**Hard gate:** wait for developer confirmation of boundaries before creating or overwriting any `EMERGENCY.md`.

- Libraries, SDKs, and docs-only repos MAY omit the file.
- Monorepos: one file next to each independently deployable unit. Never write a root index.
- Terraform/OpenTofu: do not emit one document per module. One root file only when the repo owns production state or credentials.
- Shared libraries and internal packages do not get files.

If no unit warrants a file, say so, skip drafting, and finish with a short handover.

### 4. Evidence ledger

For each confirmed unit, collect observed facts and label every candidate field: observed, inferred, human-confirmed, or unknown.

Load [references/evidence.md](references/evidence.md).

Completion for this step: every confirmed unit has a candidate `id`, placement path, and a list of unknowns that block an honest Level 1 draft.

### 5. Interview

Ask only for facts required at the chosen level that the repository cannot establish. Batch questions. Cite evidence when confirming an inference.

Load [references/interview.md](references/interview.md).

Default to Level 1. Ask about Level 2+ topics, but stay at Level 1 when those answers are missing.

### 6. Draft or propose edits

Load [assets/emergency.level1.template.md](assets/emergency.level1.template.md) as scaffolding only. Do not commit scaffolding markers.

Rules:

- Put observed or human-confirmed facts in the document.
- Put inferred facts in only when low-risk (for example linking existing `CODEOWNERS` or `SECURITY.md`).
- Unknown required Level 1 facts block a finished document: leave the file unwritten unless the developer asks for an incomplete working draft, and label that draft incomplete.
- Existing `EMERGENCY.md`: lint, summarise gaps, propose edits; do not overwrite without approval.
- Never copy values from `examples/`.
- Prefer `Not applicable:` with a confirmed reason over a fabricated play.
- Prefer a shorter true step over a plausible fictional console path.
- After drafting, re-read against the ledger and remove any operational claim without a label.

### 7. Lint

After writing or editing, validate with the existing CLI:

1. `emergency lint .` if available
2. Else, from a local clone of hevitas/EMERGENCY.md: `npm run emergency -- lint <target>`
3. Else report that validation was skipped and how to run it later

Fix structural lint failures that need no new facts. If lint fails for missing human information, ask or leave the gap visible.

Passing lint means the document is structurally valid. It does not mean containment or restore steps are tested or true.

### 8. Handover

Load [references/handover.md](references/handover.md). Explain what was observed, confirmed, inferred, unknown, and which procedures remain untested. Do not claim operational readiness from lint alone.

## Completion

Done when either:

- The skill recommended omit, explained why, and wrote no file; or
- Confirmed units have drafted or proposed documents (or an explicitly incomplete draft), lint was run or explicitly skipped, and the handover is complete.
