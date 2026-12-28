---
emergency: "0.1"
id: checkout-api
level: 3
criticality: 1
data:
  classes: [pii, payments, credentials]
  note: Checkout sessions and payment intents. Holds Stripe and fraud-vendor credentials.
contacts:
  oncall: https://pagerduty.example/services/CHECKOUT
  channel: "#checkout-oncall"
  access: k8s-prod-checkout-oncall and edge-flags-writer via Okta; Stripe and Sift via break-glass vault
  directory: https://intranet.example/oncall
links:
  codeowners: CODEOWNERS
  security: SECURITY.md
  catalog: https://backstage.example/catalog/default/component/checkout-api
rto: PT30M
rpo: PT5M
failover: true
dependencies:
  - vendor://stripe
  - vendor://sift
  - datastore://postgres/checkout
  - datastore://redis/checkout-sessions
  - service://payments-api
  - repo://github.com/acme/checkout
reviewed: 2026-10-15
last_tested:
  date: 2026-10-15
  kind: failover
recovery:
  workflows:
    - .github/workflows/restore-checkout.yml
    - .github/workflows/failover-checkout.yml
---

# Checkout API

## Triage

1. Distinguish checkout outage from payment capture failure.
2. If fraud-vendor or Stripe credentials may be compromised, treat as a **suspected breach** and start Containment.
3. For regional infrastructure failure with no abuse signals, Containment Isolate may be skipped if Failover is the faster path; still Revoke credentials if keys may have been exposed.
4. Impact of shutdown: new checkout fails and the marketing site shows the degraded banner after Cut ingress; existing orders and Stripe webhooks are unaffected.

## Containment

### Cut ingress

1. Flip the edge feature flag `checkout.kill_switch` to `on`.
2. Confirm the marketing site shows the degraded checkout banner.

### Isolate

1. Set the `checkout-api` Deployment replicas to `0` in the primary cluster.
2. Drain the `checkout` Kafka consumer group.

### Revoke credentials

1. Rotate secrets under `prod/checkout-api/*` in the secret store.
2. Roll Stripe and Sift API keys assigned to this service.
3. Invalidate Redis session keys only after forensic snapshot if breach is suspected.

## Restore

1. Run workflow `.github/workflows/restore-checkout.yml` with the approved PITR timestamp.
2. Wait for the workflow to report database and Redis restore success.
3. Scale primary Deployment back up and clear `checkout.kill_switch`.
4. Verify: create a sandbox checkout and confirm payment intent `requires_capture` or `succeeded`.

## Failover

1. Run workflow `.github/workflows/failover-checkout.yml` to promote the secondary region.
2. Confirm DNS for `checkout.example` points at the secondary ingress.
3. Verify synthetic checkout in the secondary region.
4. Leave primary isolated until a deliberate failback is scheduled.
