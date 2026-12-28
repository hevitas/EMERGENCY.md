# Containment and Recovery Spec v0.1

## Status

This document is the normative Containment and Recovery Spec version `0.1`.

An `EMERGENCY.md` file that declares `emergency: "0.1"` MUST conform to this document.

## Purpose

`EMERGENCY.md` is the colocated emergency record for one deployable service or for a repository that owns production state or credentials.

It exists so an on-call engineer who does not own the service can triage, contain, shut down, and restore it at 3 AM.

This file is the authoring copy. A later aggregator or export may become the disaster copy when GitHub or the primary cloud is unavailable. This version of the spec does not define that export.

## Non-goals

- Organization-wide business continuity plans, legal notification, facilities, or HR procedures
- Replacing `CODEOWNERS`, `SECURITY.md`, service catalogs, or on-call systems
- Public open-source library profiles
- Multi-repository aggregation or offline HTML/JSON bundles

## Audience

Private company engineering teams. Documents live next to the thing they describe.

## Unit of documentation

One emergency document describes one deployable.

| Situation | Location |
| --- | --- |
| Single-service repository | `EMERGENCY.md` at the repository root |
| Monorepo | `EMERGENCY.md` next to each deployable, for example `services/payments/EMERGENCY.md` |
| Monolith | One root `EMERGENCY.md` for the one deployable |
| Repository that owns production state or credentials | Root `EMERGENCY.md` for that state-owning system |

A root `EMERGENCY.md` in a monorepo is valid only when it describes a real deployable with a unique `id`. It MUST NOT act as an index of nested services.

Libraries and documentation-only repositories MAY omit `EMERGENCY.md`. Tools MUST NOT fail a repository solely because no emergency file exists, unless the caller opts into that check.

## What this file owns

`EMERGENCY.md` owns emergency-specific fields:

- Data held and criticality
- Containment and shutdown
- Restore and optional failover
- Recovery time and recovery point targets
- Last reviewed and last tested exercise records
- Continuity-critical dependencies

It MUST NOT become the source of truth for owners, vulnerability disclosure, architecture, or personal contact details. Those belong in existing systems and MAY be linked.

## Secrets and personal data

The file MUST NOT contain:

- Secret values, tokens, passwords, or private keys
- Personal phone numbers
- Personal email addresses
- Home addresses

Steps MAY name consoles, feature flags, WAF modes, task counts, break-glass roles, and secret-store paths. Access material stays in the secret store or an out-of-band directory.

## File format

An emergency document is a Markdown file named `EMERGENCY.md` with:

1. YAML frontmatter delimited by `---`
2. A Markdown body with required section headings

Frontmatter is machine-readable. Markdown is the human runbook.

## Discovery

An emergency document is any file named `EMERGENCY.md`.

The `id` field identifies the deployable. Two emergency documents in the same repository MUST NOT share an `id`.

## Maturity levels

Every document declares `level: 1`, `2`, or `3`. Tools enforce the requirements of the declared level.

### Level 1 — Minimum viable

Required so someone can identify the service, understand what data is at risk, reach a role channel, triage the incident, and contain it.

Required frontmatter:

- `emergency`
- `id`
- `level`
- `criticality`
- `data`
- `contacts.oncall`
- `contacts.channel`

Required Markdown:

- Title (`#`)
- `## Triage`
- `## Containment` with required plays

`reviewed` and `last_tested` are optional at Level 1.

### Level 2 — Recoverable

Level 1 plus recovery targets, dependencies, a document review date, a tested exercise record, and restore steps.

Required additions:

- `rto`
- `rpo`
- `failover`
- `dependencies`
- `reviewed`
- `last_tested`
- `## Restore`

If `failover` is `true`, `## Failover` is also required.

A stale `reviewed` or `last_tested` date SHOULD produce a warning.

### Level 3 — Auditable / automated

Level 2 plus links to executable recovery workflows, and enforced freshness of `reviewed` and `last_tested`.

Required additions:

- `recovery.workflows` with at least one entry

A stale `reviewed` or `last_tested` date MUST fail validation.

## Frontmatter fields

### Common fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `emergency` | string | yes | Spec version. MUST be `"0.1"`. |
| `id` | string | yes | Deployable identifier. Lowercase DNS-like slug, unique within the repository. Pattern: `^[a-z0-9]([a-z0-9-]*[a-z0-9])?$`. |
| `level` | integer | yes | `1`, `2`, or `3`. |
| `criticality` | integer | yes | Criticality tier. See below. |
| `data` | object | yes | Data classification. |
| `data.classes` | array of strings | yes | One or more of `public`, `internal`, `confidential`, `pii`, `credentials`, `payments`, `health`. `health` means PHI/ePHI. |
| `data.note` | string | yes | Short human note about what data is held. |
| `contacts` | object | yes | Role and channel contacts. |
| `contacts.oncall` | string | yes | Role or on-call system URL. |
| `contacts.channel` | string | yes | Team channel name or URL. |
| `contacts.access` | string | no | Break-glass role, Okta group, or SSO profile needed to run Containment. |
| `contacts.directory` | string | no | Out-of-band people directory URL or path. |
| `links` | object | no | Pointers to related sources. |
| `links.codeowners` | string | no | Path or URL to CODEOWNERS. |
| `links.security` | string | no | Path or URL to SECURITY.md. |
| `links.catalog` | string | no | Path or URL to a service catalog entry. |
| `reviewed` | string | Level 2+ | ISO 8601 date `YYYY-MM-DD` of the last document review. Optional at Level 1. |

### Criticality tiers

| Value | Meaning |
| --- | --- |
| `1` | Customer, revenue, safety, or legal impact if the service is unavailable |
| `2` | Important internal or supporting service |
| `3` | Best-effort |

Organizations MAY map local names onto these tiers. The numeric values remain as defined here.

### Level 2+ fields

| Field | Type | Required from | Description |
| --- | --- | --- | --- |
| `rto` | string | Level 2 | Recovery time objective as an ISO 8601 duration, for example `PT1H`. This is a target. |
| `rpo` | string or null | Level 2 | Recovery point objective as an ISO 8601 duration, or `null` when the service holds no persistent data. |
| `failover` | boolean | Level 2 | Whether the service claims a failover capability. |
| `dependencies` | array of strings | Level 2 | Continuity-critical dependency URIs. MAY be empty. |
| `reviewed` | string | Level 2 | Most recent document review date. |
| `last_tested` | object | Level 2 | Most recent continuity exercise. |
| `last_tested.date` | string | Level 2 | ISO 8601 date `YYYY-MM-DD`. |
| `last_tested.kind` | string | Level 2 | One of `restore`, `failover`, `containment`, `tabletop`. |

Updating `reviewed` asserts that the review checklist items below were checked on that date. Tools trust the date. The person who bumps it is accountable for that assertion.

Updating `last_tested.date` asserts that the named kind of exercise was performed on that date. Tools trust the date. The person who bumps it is accountable for that assertion.

Default freshness window: 365 days from the current date. The same window applies to `reviewed` and `last_tested`.

| Level | Stale `reviewed` or `last_tested` |
| --- | --- |
| 1 | Ignored if absent; warn if present and stale |
| 2 | Warn |
| 3 | Fail |

When `reviewed` is stale, tools MUST tell the author to re-check:

- data classes and note
- criticality
- containment steps, including any `Not applicable:` reasons
- on-call role, channel, and access note if declared
- shutdown impact stated in Triage
- dependencies, RTO, RPO, and failover, if declared

### Level 3 fields

| Field | Type | Required from | Description |
| --- | --- | --- | --- |
| `recovery` | object | Level 3 | Automation links. |
| `recovery.workflows` | array of strings | Level 3 | Repo-relative paths or URLs to recovery workflows. At least one entry. |

Tools MUST check that each workflow entry is a non-empty path or URL. Tools MUST NOT execute the workflows as part of linting.

## Dependency URI grammar

Dependencies use these schemes. Tools in v0.1 validate syntax only. They MUST NOT require the target to exist.

### `repo://`

```
repo://<host>/<org>/<repo>[#<path>]
```

Examples:

- `repo://github.com/acme/payments`
- `repo://github.com/acme/platform#services/payments`

`<host>`, `<org>`, and `<repo>` MUST be non-empty. `<path>` is optional and identifies a path inside a monorepo.

### `service://`

```
service://<id>
```

`<id>` MUST match the same slug pattern as frontmatter `id`.

### `vendor://`

```
vendor://<name>
```

`<name>` MUST be a lowercase slug, for example `stripe` or `salesforce`.

### `datastore://`

```
datastore://<kind>/<name>
```

`<kind>` and `<name>` MUST be lowercase slugs, for example `postgres/payments` or `s3/receipts`.

## Markdown sections

Sections use ATX headings. Required headings MUST appear in this order:

1. `# <name>` — human title for the deployable
2. `## Triage`
3. `## Containment`
4. `## Restore` — required at Level 2 and Level 3
5. `## Failover` — required when `failover` is `true`

Additional sections are allowed after the required ones.

### Triage

`## Triage` MUST help the reader decide whether this is an availability incident or a suspected breach.

`## Triage` MUST state the expected impact of shutting the service down, in one or two sentences. Example: new checkout fails; existing orders and webhooks are unaffected.

If a breach is suspected, the reader MUST start with Containment before Restore.

### Containment

`## Containment` MUST include these plays as `###` headings:

- `### Isolate` — stop or isolate the service compute
- `### Cut ingress` — block or drain inbound traffic
- `### Revoke credentials` — revoke this service’s credentials and tokens, including third-party OAuth tokens this service holds

Tools MUST NOT require a fixed heading order among these plays. Authors SHOULD list plays in execution order. For user-facing services, that is typically `### Cut ingress`, then `### Isolate`, then `### Revoke credentials`, so traffic is drained before compute is stopped.

Additional plays are allowed, for example `### Disable vendor integration`.

Each play body MUST be non-empty.

If a play applies, it MUST give concrete steps. Steps MUST be executable by an on-call engineer who does not own the service. Steps MUST NOT include secret values. When Containment needs elevated access, authors SHOULD set `contacts.access` to the break-glass role, Okta group, or SSO profile required.

If a play does not apply to this deployable, the body MUST start with `Not applicable:` followed by a reason. Example:

```markdown
### Revoke credentials

Not applicable: this deployable holds no credentials, tokens, or vendor keys.
```

This service’s document owns how to disable its own integrations and revoke its own tokens. Vendor-wide incident response is out of scope.

### Restore

`## Restore` MUST describe how to recover service availability and data to the stated RTO and RPO targets, including:

- Where backups or rebuild sources live
- Restore steps
- How to verify the restore succeeded

### Failover

When `failover` is `true`, `## Failover` MUST describe how to fail over and how to verify the failover.

## Conformance

A document conforms to Containment and Recovery Spec v0.1 when:

1. Its filename is `EMERGENCY.md`
2. Its frontmatter validates against the JSON Schema for its declared `level`
3. Its Markdown contains the required headings for that level
4. Each required containment play has a non-empty body of concrete steps or a `Not applicable:` reason
5. Its dependency URIs, if present, match the grammar in this document
6. Its `id` is unique among emergency documents in the same repository

The companion JSON Schema lives at `schema/emergency-0.1.json`.

The companion CLI is `emergency lint`.
