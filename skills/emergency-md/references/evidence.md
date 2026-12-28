# Evidence labels

Keep a ledger for every candidate field that may enter `EMERGENCY.md`. Labels:

| Label | Meaning | May enter the document? |
| --- | --- | --- |
| observed | Found in repository files or local read-only inspection | Yes |
| inferred | Reasonable conclusion from observed facts | Only if low-risk |
| human-confirmed | Stated or approved by the developer | Yes |
| unknown | Not established | No (blocks finished Level 1 if required) |

## Low-risk inferences

Allowed examples:

- Linking `links.codeowners` or `links.security` when those files exist at known paths
- Proposing an `id` slug from a package or service directory name (still confirm before writing)
- Inferring that a worker with no HTTP server may use `Not applicable:` for Cut ingress (still confirm)

## High-risk fields (need observed or human-confirmed)

- `criticality`
- `data.classes` and `data.note`
- `contacts.oncall`, `contacts.channel`, `contacts.access`
- Shutdown impact
- Concrete Containment steps and `Not applicable:` reasons
- `rto`, `rpo`, `failover`, `dependencies`
- Restore / Failover bodies
- `reviewed`, `last_tested`
- `recovery.workflows`

## Maturity gates

- Default `level: 1`.
- Emit Level 2 only when RTO, RPO, failover, dependencies, `reviewed`, `last_tested`, and Restore are observed or human-confirmed.
- Emit Level 3 only when Level 2 is justified and at least one real recovery workflow path or URL exists.

## Anti-fabrication

- Do not invent console names, cluster names, secret paths, or vendor dashboards to make lint pass.
- Do not copy operational details from the spec repository `examples/`.
- Prefer a shorter true step over a plausible fictional one.
- Prefer confirmed `Not applicable:` over a made-up play.
- After drafting, delete any operational claim that has no label on the ledger.
