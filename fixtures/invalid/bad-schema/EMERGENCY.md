---
emergency: "0.1"
id: BAD_ID
level: 1
criticality: 1
data:
  classes: [internal]
  note: Invalid id pattern for schema fixture.
contacts:
  oncall: https://pagerduty.example/services/TEST
  channel: "#test"
---

# Bad Schema

## Triage

Decide breach vs outage.

## Containment

### Isolate

1. Stop the service.

### Cut ingress

1. Block traffic.

### Revoke credentials

1. Rotate keys.
