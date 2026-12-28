---
emergency: "0.1"
id: payments-api
level: 1
criticality: 1
data:
  classes: [pii, payments, credentials]
  note: Card tokens via Stripe; customer email and billing address in the API database. No raw PAN storage.
contacts:
  oncall: https://pagerduty.example/services/PAYMENTS
  channel: "#payments-oncall"
  access: aws-prod-payments-oncall and cloudflare-payments-waf via Okta; Stripe and Salesforce via break-glass vault
  directory: https://intranet.example/oncall
links:
  codeowners: CODEOWNERS
  security: SECURITY.md
---

# Payments API

## Triage

1. Confirm the symptom: elevated 5xx, missing charges, or unexpected Stripe activity.
2. If credentials may be compromised, treat this as a **suspected breach** and start with Containment.
3. If the service is only unavailable with no sign of abuse, Isolate only if needed for load shedding, then escalate to the owning team. This Level 1 document has no Restore section.
4. Impact of shutdown: new payment API calls fail; in-flight Stripe webhooks queue and retry; existing settled charges are unaffected.

## Containment

### Cut ingress

1. In Cloudflare / edge WAF, enable the `payments-api-block-all` rule for host `api.payments.example`.
2. Confirm synthetic checks return 403.

### Isolate

1. Open the AWS ECS console for cluster `prod-payments`.
2. Set desired task count for service `payments-api` to `0`.
3. Confirm no running tasks remain.

### Revoke credentials

1. In AWS Secrets Manager, rotate `prod/payments-api/db` and `prod/payments-api/stripe`.
2. In Stripe Dashboard → Developers → API keys, roll the restricted key used by this service.
3. In the Salesforce Connected App used by this service, revoke the OAuth refresh token named `payments-api-prod`.
4. Redeploy only after credentials are rotated and Isolate/Cut ingress are reversed intentionally.
