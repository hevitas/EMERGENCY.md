---
emergency: "0.1"
id: billing-worker
level: 2
criticality: 1
data:
  classes: [pii, payments, credentials]
  note: Invoice rows and Stripe customer IDs. Worker holds a Stripe restricted key.
contacts:
  oncall: https://pagerduty.example/services/BILLING
  channel: "#billing-oncall"
  access: aws-prod-billing-oncall via Okta; Stripe via break-glass vault
links:
  codeowners: CODEOWNERS
rto: PT1H
rpo: PT15M
failover: false
dependencies:
  - vendor://stripe
  - datastore://postgres/billing
  - service://payments-api
  - repo://github.com/acme/billing
reviewed: 2026-11-02
last_tested:
  date: 2026-11-02
  kind: restore
---

# Billing Worker

## Triage

1. Check whether invoices are delayed or Stripe webhooks are failing.
2. If the worker's Stripe key or database credentials may be exposed, treat as a **suspected breach** and start Containment.
3. Otherwise contain only as needed to stop bad writes, then Restore.
4. Impact of shutdown: new invoices stop; existing paid invoices stay intact; Stripe webhooks for this worker are rejected until Restore.

## Containment

### Cut ingress

1. Disable the Stripe webhook endpoint for `billing-worker` in the Stripe Dashboard.
2. Block the worker's ingress path in the API gateway if it exposes an admin callback.

### Isolate

1. In the deploy console, scale `billing-worker` to zero replicas.
2. Pause the `billing-invoice` queue consumers.

### Revoke credentials

1. Rotate `prod/billing-worker/stripe` in the secret store.
2. Roll the Stripe restricted key assigned to this worker.
3. Rotate the Postgres role `billing_worker` password and update the secret store entry.

## Restore

1. Confirm the latest automated backup for `datastore://postgres/billing` completed within the RPO window (15 minutes).
2. Restore the `billing` database to the PITR timestamp agreed in triage, using the standard RDS restore runbook linked from the platform wiki.
3. Scale `billing-worker` back to the previous replica count.
4. Re-enable the Stripe webhook endpoint.
5. Verify: replay a test invoice event and confirm a matching row in `invoices` with status `open` or `paid`.
