---
emergency: "0.1"
id: nightly-report
level: 1
criticality: 3
data:
  classes: [internal]
  note: Nightly PDF report generator. Reads an internal warehouse view; holds no secrets beyond the shared CI OIDC role.
contacts:
  oncall: https://pagerduty.example/services/DATA
  channel: "#data-oncall"
  access: data-jobs-operator via Okta
---

# Nightly Report Worker

## Triage

1. Confirm whether the job failed, hung, or produced unexpected output.
2. Suspected abuse of the CI OIDC role → Containment first.
3. Ordinary job failure → Isolate the schedule, then escalate to the data team.
4. Impact of shutdown: nightly PDF stop; dashboards keep yesterday's report; no customer-facing traffic is affected.

## Containment

### Cut ingress

Not applicable: this worker exposes no inbound network endpoint.

### Isolate

1. Disable the `nightly-report` cron schedule in the job runner console.
2. Cancel any in-flight `nightly-report` run.

### Revoke credentials

1. Invalidate the GitHub Actions OIDC trust for the `nightly-report` workflow if the identity may be compromised.
2. Otherwise leave the shared data-platform OIDC role in place and escalate to platform on-call.
