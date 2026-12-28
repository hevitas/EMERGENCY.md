---
emergency: "0.1"
id: empty-play
level: 1
criticality: 3
data:
  classes: [internal]
  note: Fixture with an empty containment play body.
contacts:
  oncall: https://pagerduty.example/services/TEST
  channel: "#test"
---

# Empty Play

## Triage

Decide breach vs outage.

## Containment

### Isolate

1. Stop the service.

### Cut ingress

### Revoke credentials

1. Rotate keys.
