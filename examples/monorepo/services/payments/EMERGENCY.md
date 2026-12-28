---
emergency: "0.1"
id: payments-service
level: 1
criticality: 1
data:
  classes: [payments, credentials]
  note: Payment orchestration inside the platform monorepo. Stripe credentials only.
contacts:
  oncall: https://pagerduty.example/services/PAYMENTS
  channel: "#payments-oncall"
  access: monorepo-prod-payments-oncall via Okta; Stripe via break-glass vault
---

# Payments Service

## Triage

1. Confirm whether checkout or settlement is affected.
2. Suspected credential abuse → Containment first.
3. Availability-only failure → Isolate if needed, then escalate to the owning team for restore.
4. Impact of shutdown: new payment orchestration fails; settled ledger entries remain; gateway returns 503 for the payments route after Cut ingress.

## Containment

### Cut ingress

1. Disable the `payments` route in the shared API gateway config and roll the gateway.

### Isolate

1. From the monorepo deploy UI, scale `services/payments` to zero in production.

### Revoke credentials

1. Rotate `prod/services/payments/stripe` in the secret store.
2. Roll the Stripe key used by this package.
