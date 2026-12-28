# Discovery

Inspect the working tree with ordinary reads and searches. Keep an evidence ledger in the conversation. Stop when further reading cannot change documentation units or the Level 1 interview.

## Hard limits

- Read source, manifests, CI, and docs.
- Do not open `.env`, credential files, private keys, kubeconfig secrets, or Terraform state (`*.tfstate`, `*.tfstate.backup`). Record that state files exist if present.
- Do not run production, cloud, cluster, or Terraform apply/plan against real backends.
- Do not execute containment, restore, or failover.

## Order

1. Identify the git root in scope. If ownership may span repos or multi-root workspaces, ask.
2. Classify the repository type.
3. Find existing emergency-like docs: `EMERGENCY.md`, runbooks, `SECURITY.md`, `CODEOWNERS`, catalog entries.
4. Propose documentation units from the spec location table.
5. For each candidate, collect deploy/runtime/ingress/datastore/secret-path/vendor/CI/recovery evidence.
6. Label each field observed, inferred, human-confirmed, or unknown.

## Architecture rules

### Library, SDK, docs-only, or this spec/tooling repo

Recommend omit. This includes repositories whose product is the Containment and Recovery Spec, the `emergency` CLI, examples, or fixtures.

### Single-service repository or monolith

Propose one root `EMERGENCY.md` only after confirming the repo is deployed or owns production state.

### Monorepo

Propose one `EMERGENCY.md` next to each independently deployable unit (for example `services/payments/EMERGENCY.md`).

- Shared libraries, generated clients, and internal packages do not get files.
- Never write a root file that only indexes nested services.
- A root file is valid only when it describes a real deployable with a unique `id`.

### Terraform / OpenTofu

Do not emit one document per module or resource.

- If the repo owns production state or credentials, propose one root document for that state-owning system.
- Reusable module repos with no state ownership MAY omit.

### Kubernetes

Treat Deployments, Helm charts, and Kustomize overlays as deployment evidence for an owning service, unless the repo’s product is cluster operations.

Confirm units from release workflows and independent containment, not from the number of YAML files. A manifests-only repo may be one deployable or several.

### Serverless

Functions that ship and fail independently MAY be separate deployables. Functions that always release as one application SHOULD stay one document. Confirm from deploy pipelines.

### Combinations

Decide units from independent deploy/release and independent containment. Attach infra ownership as evidence. Shared databases or clusters become dependencies or notes unless that shared system is itself owned here.

## Boundary heuristic

A unit warrants a document when it can be deployed, isolated, or have its credentials revoked independently, or when the repo owns production state or credentials.

Directory names alone are not enough. Present candidates and wait for confirmation before writing files.

## Signals to collect (names and paths only)

- Deploy workflows and release configs
- Runtime: ECS/K8s/Workers/Cloud Functions/VMs
- Ingress: WAF, gateway, DNS, feature flags used as kill switches
- Datastores and backup/PITR mentions in docs or jobs
- Secret-store path names and vendor SDK usage (not values)
- Health checks and synthetic monitors
- Recovery workflows under `.github/workflows/` or equivalent
- Existing `EMERGENCY.md` files and their `id`s (must stay unique)
