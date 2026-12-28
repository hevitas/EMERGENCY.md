# Containment and Recovery Spec

`SECURITY.md` tells people how to report a vulnerability. `EMERGENCY.md` tells your on-call engineer how to survive one at 3 AM.

This repository defines **Containment and Recovery Spec v0.1**: a colocated, breach-aware emergency document for one deployable (or a repo that owns production state), plus a JSON Schema, TypeScript linter, GitHub Action, and worked examples. YAML frontmatter is machine-readable. Markdown sections are the human runbook.

## Level 1 example

```markdown
---
emergency: "0.1"
id: payments-api
level: 1
criticality: 1
data:
  classes: [pii, payments, credentials]
  note: Card tokens via Stripe; customer email and billing address in the API database. No raw PAN storage.
contacts:
  oncall: https://pagerduty.example/services/PAYMENTS
  channel: "#payments-oncall"
  access: aws-prod-payments-oncall and cloudflare-payments-waf via Okta; Stripe and Salesforce via break-glass vault
  directory: https://intranet.example/oncall
links:
  codeowners: CODEOWNERS
  security: SECURITY.md
---

# Payments API

## Triage

1. Confirm the symptom: elevated 5xx, missing charges, or unexpected Stripe activity.
2. If credentials may be compromised, treat this as a **suspected breach** and start with Containment.
3. If the service is only unavailable with no sign of abuse, Isolate only if needed for load shedding, then escalate to the owning team. This Level 1 document has no Restore section.
4. Impact of shutdown: new payment API calls fail; in-flight Stripe webhooks queue and retry; existing settled charges are unaffected.

## Containment

### Cut ingress

1. In Cloudflare / edge WAF, enable the `payments-api-block-all` rule for host `api.payments.example`.
2. Confirm synthetic checks return 403.

### Isolate

1. Open the AWS ECS console for cluster `prod-payments`.
2. Set desired task count for service `payments-api` to `0`.
3. Confirm no running tasks remain.

### Revoke credentials

1. In AWS Secrets Manager, rotate `prod/payments-api/db` and `prod/payments-api/stripe`.
2. In Stripe Dashboard → Developers → API keys, roll the restricted key used by this service.
3. In the Salesforce Connected App used by this service, revoke the OAuth refresh token named `payments-api-prod`.
4. Redeploy only after credentials are rotated and Isolate/Cut ingress are reversed intentionally.
```

See [`SPEC.md`](SPEC.md) for the full normative rules, and [`examples/`](examples/) for Level 1–3 documents, a monorepo, Terraform state, a stateless service with `rpo: null`, and a worker with a `Not applicable:` containment play.

## What this file owns

| Owns | Links out |
| --- | --- |
| Data held, criticality | Owners / CODEOWNERS |
| Containment and shutdown | On-call systems |
| Restore / failover | SECURITY.md / vuln disclosure |
| RTO / RPO targets | Service catalog |
| `reviewed`, `last_tested`, dependencies | |

No secrets, personal phone numbers, or personal emails in git. Role and on-call links only.

## Maturity levels

| Level | Intent | Adds |
| --- | --- | --- |
| 1 | Minimum viable | Identity, data, contacts, triage, containment plays |
| 2 | Recoverable | RTO/RPO, dependencies, `reviewed`, `last_tested`, restore |
| 3 | Auditable / automated | Recovery workflow links; stale `reviewed` or `last_tested` fails CI |

## Lint locally

Requires Node.js 22 or later. This repository’s CI and GitHub Action use Node.js 26.15.1.

```bash
npm install
npm test
npm run lint:emergency
npm run emergency -- lint examples
```

Options:

```bash
npm run emergency -- lint . --require-file
npm run emergency -- lint . --freshness-days 180
```

Exit code `1` means errors. Level 2 stale `reviewed` or `last_tested` warns; Level 3 fails.

## GitHub Action

```yaml
name: emergency
on:
  pull_request:
  push:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: hevitas/EMERGENCY.md/action@v0.1
        with:
          path: .
          require-file: "false"
          freshness-days: "365"
```

Defaults:

- Fail on schema or required-section errors
- Warn on stale Level 2 `reviewed` or `last_tested`
- Fail on stale Level 3 `reviewed` or `last_tested`
- Do not fail when no `EMERGENCY.md` exists unless `require-file: true`

## Agent skill: `/emergency-md`

[`skills/emergency-md`](skills/emergency-md) is a portable [Agent Skill](https://agentskills.io) that guides an AI coding agent through drafting, reviewing, or updating `EMERGENCY.md` files against this specification.

It inspects the repository, asks only for facts the repo cannot prove, defaults to Level 1, and validates with `emergency lint` when available. It does not invent operational readiness, read secret values or Terraform state, or execute containment, restore, or failover.

### Install

Install into a consumer repository or your user skills directory:

```bash
gh skill install hevitas/EMERGENCY.md emergency-md
```

Or copy the skill folder:

```bash
mkdir -p .agents/skills
cp -R path/to/EMERGENCY.md/skills/emergency-md .agents/skills/emergency-md
```

In this repository, `.agents/skills/emergency-md` is a symlink to [`skills/emergency-md`](skills/emergency-md) so `/emergency-md` works during development. If a Windows checkout does not materialise the symlink, copy the folder as above. For Claude Code, also place or symlink the skill under `.claude/skills/emergency-md`.

Then invoke `/emergency-md` in a compatible coding agent.

### Lint after drafting

Prefer the published CLI when available. Until `@emergency-spec/cli` is published, validate from a local clone of this repository:

```bash
npm install
npm run emergency -- lint /path/to/consumer-repo
```

Passing lint means the document is structurally valid. It does not mean containment or restore steps have been tested.

## Repository layout

| Path | Purpose |
| --- | --- |
| [`SPEC.md`](SPEC.md) | Normative v0.1 specification |
| [`schema/emergency-0.1.json`](schema/emergency-0.1.json) | Frontmatter JSON Schema |
| [`packages/cli`](packages/cli) | `emergency lint` CLI |
| [`action/`](action/) | GitHub Action wrapper |
| [`examples/`](examples/) | Valid documents |
| [`fixtures/invalid/`](fixtures/invalid/) | Invalid fixtures for tests |
| [`skills/emergency-md`](skills/emergency-md) | Agent Skill to draft or review `EMERGENCY.md` |

## Roadmap

- Multi-repo aggregator that resolves `service://` links across repositories
- Offline HTML/JSON export for use when GitHub or the primary cloud is unavailable

The schema keeps stable `id`s and dependency URIs so those can land without breaking v0.1 documents.

## License

Apache License 2.0. See [`LICENSE`](LICENSE).
