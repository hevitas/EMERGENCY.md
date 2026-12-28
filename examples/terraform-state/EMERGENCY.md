---
emergency: "0.1"
id: prod-terraform
level: 2
criticality: 1
data:
  classes: [credentials, confidential]
  note: Terraform state and provider credentials for production infrastructure. State may contain secret material.
contacts:
  oncall: https://pagerduty.example/services/PLATFORM
  channel: "#platform-oncall"
  access: aws-prod-terraform-breakglass and github-env-production-admin via Okta
  directory: https://intranet.example/oncall
links:
  codeowners: CODEOWNERS
rto: PT4H
rpo: PT1H
failover: false
dependencies:
  - vendor://aws
  - datastore://s3/tfstate-prod
  - repo://github.com/acme/infra
reviewed: 2026-08-01
last_tested:
  date: 2026-08-01
  kind: tabletop
---

# Production Terraform

## Triage

1. Confirm whether the incident is state corruption, provider outage, or suspected credential theft.
2. Suspected breach of CI or state-bucket credentials → Containment first.
3. Do not `terraform apply` during a suspected breach until Revoke credentials is complete.
4. Impact of shutdown: production applies stop; running workloads keep their last applied state; no customer traffic path is cut by this document alone.

## Containment

### Cut ingress

1. Block public access changes on the state bucket; ensure the bucket policy is private-only.
2. Temporarily deny `s3:PutObject` on `tfstate-prod` for CI roles if apply must stop.

### Isolate

1. Disable the GitHub Environment `production` required reviewers workflow by locking the environment.
2. Cancel any in-flight `terraform apply` runs in CI.

### Revoke credentials

1. Rotate the AWS IAM role credentials used by Terraform CI.
2. Rotate any Terraform Cloud / remote backend tokens referenced by this repo.
3. Invalidate GitHub Actions OIDC trust only if the identity itself is compromised; prefer role policy lockdown first.

## Restore

1. Restore the state object from S3 versioning to the last known-good version within RPO.
2. Run `terraform plan` in a break-glass role and review drift.
3. Apply only after platform on-call approval.
4. Verify: `terraform plan` reports no unexpected destroys for critical resources.
