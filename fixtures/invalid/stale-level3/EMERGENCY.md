---
emergency: "0.1"
id: stale-checkout
level: 3
criticality: 1
data:
  classes: [pii]
  note: Level 3 fixture with deliberately stale last_tested and reviewed.
contacts:
  oncall: https://pagerduty.example/services/TEST
  channel: "#test"
rto: PT1H
rpo: PT15M
failover: false
dependencies: []
reviewed: 2020-01-01
last_tested:
  date: 2020-01-01
  kind: restore
recovery:
  workflows:
    - .github/workflows/restore.yml
---

# Stale Level 3

## Triage

Decide breach vs outage.

## Containment

### Cut ingress

1. Block traffic.

### Isolate

1. Stop the service.

### Revoke credentials

1. Rotate keys.

## Restore

1. Restore from backup.
2. Verify health check.
