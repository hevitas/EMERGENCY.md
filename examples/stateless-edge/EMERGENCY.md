---
emergency: "0.1"
id: edge-router
level: 2
criticality: 2
data:
  classes: [internal]
  note: Stateless request router. Configuration lives in git; no customer data store.
contacts:
  oncall: https://pagerduty.example/services/EDGE
  channel: "#edge-oncall"
  access: cloudflare-edge-admin via Okta
rto: PT15M
rpo: null
failover: true
dependencies:
  - vendor://cloudflare
  - service://checkout-api
  - repo://github.com/acme/edge
reviewed: 2026-12-01
last_tested:
  date: 2026-12-01
  kind: failover
---

# Edge Router

## Triage

1. Confirm whether traffic is failing at the edge or at an upstream service.
2. Suspected config or credential compromise for the edge account → Containment first.
3. Regional edge failure with no abuse → Failover.
4. Impact of shutdown: www.example serves the maintenance worker after Cut ingress; origin services keep running and are reachable only from internal paths.

## Containment

### Cut ingress

1. In Cloudflare, switch the route for `www.example` to the maintenance worker.
2. Confirm origin health checks stop receiving traffic.

### Isolate

1. Disable the `edge-router` Worker / process in the primary region via the deploy console.

### Revoke credentials

1. Rotate the Cloudflare API token used by this repo's deploy workflow.
2. Rotate any origin pull certificates if they may be exposed.

## Restore

1. Redeploy the last known-good git tag with the edge deploy workflow.
2. Clear the maintenance route.
3. Verify: synthetic request to `/healthz` returns 200 from the primary.

## Failover

1. Promote the secondary region pool in the traffic manager.
2. Confirm DNS / anycast shift completes.
3. Verify synthetic checks pass against the secondary.
