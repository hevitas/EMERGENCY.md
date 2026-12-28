---
emergency: "0.1"
id: ledger-service
level: 2
criticality: 1
data:
  classes: [confidential, payments]
  note: Double-entry ledger entries. No direct card data.
contacts:
  oncall: https://pagerduty.example/services/LEDGER
  channel: "#ledger-oncall"
  access: monorepo-prod-ledger-oncall via Okta
rto: PT2H
rpo: PT5M
failover: false
dependencies:
  - datastore://postgres/ledger
  - service://payments-service
  - repo://github.com/acme/platform#services/ledger
reviewed: 2026-09-20
last_tested:
  date: 2026-09-20
  kind: restore
---

# Ledger Service

## Triage

1. Distinguish read-only ledger lag from write failures.
2. Suspected unauthorized writes → Containment first, preserve evidence before restore.
3. Otherwise Isolate if needed, then Restore.
4. Impact of shutdown: new ledger writes fail; payments that already posted keep their existing entries; mesh callers see unavailable for the ledger gRPC route after Cut ingress.

## Containment

### Cut ingress

1. Remove the ledger gRPC route from the service mesh and apply.

### Isolate

1. Scale `services/ledger` Deployment to zero.

### Revoke credentials

1. Rotate the Postgres role `ledger_app`.
2. Revoke any long-lived service account keys listed under `prod/services/ledger`.

## Restore

1. PITR restore `datastore://postgres/ledger` to the last known-good timestamp.
2. Scale `services/ledger` back up.
3. Verify: balance checksum job completes with exit code 0.
