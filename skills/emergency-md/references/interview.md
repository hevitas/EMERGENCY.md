# Interview

Ask only for facts required to write an honest document at the chosen level, and only when repository evidence cannot establish them. Prefer conversation that works in any coding agent.

## Rules

- Batch questions; do not drip one field at a time when several are still unknown.
- Cite repository evidence when confirming an inference. Do not re-ask what `CODEOWNERS`, workflows, or manifests already show unless the inference is unsafe.
- Prefer “unknown” over a guessed PagerDuty URL, Slack channel, RTO, or test date.
- Never copy contacts or steps from the spec repository `examples/`.
- If required Level 1 contacts remain unknown, leave the file unwritten unless the developer explicitly asks for an incomplete working draft.

## Level 1 — always resolve if not confirmed

1. Should each candidate unit get an `EMERGENCY.md`? Confirm path and `id`.
2. `criticality`: 1 customer/revenue/safety/legal, 2 important internal, 3 best-effort.
3. `data.classes` and `data.note` when code evidence is incomplete.
4. `contacts.oncall` (role or on-call system URL) and `contacts.channel`.
5. Shutdown impact in one or two sentences for Triage.
6. For each play — Isolate, Cut ingress, Revoke credentials — does it apply? If yes, what console, role, flag, or secret-store path? If no, what `Not applicable:` reason?
7. `contacts.access` when Containment needs elevated rights.

## Level 2+ — ask, do not require for a first document

Ask about these; stay at Level 1 when answers are missing:

- RTO and RPO (or `rpo: null` if no persistent data)
- Whether failover exists
- Continuity-critical dependencies (`service://`, `vendor://`, `datastore://`, `repo://`)
- Where backups or rebuild sources live, and restore verification
- Whether a document review happened (`reviewed`) and whether a continuity exercise happened (`last_tested.date` / `kind`)
- Level 3 only: real recovery workflow paths or URLs that already exist

Never set `reviewed` or `last_tested` to today unless the developer confirms that review or exercise occurred.

## Suggested batch (adapt to evidence)

```
For <path> (candidate id: <id>):

1. Confirm this unit should get EMERGENCY.md at this path with this id.
2. Criticality (1 / 2 / 3)?
3. Data classes and a short note about what data is held?
4. On-call URL or role link, and team channel?
5. Impact of shutting this unit down?
6. Isolate / Cut ingress / Revoke credentials: apply or Not applicable (with reason)? Name the real console/role/path when applicable.
7. Break-glass access note needed?
8. Optional now: RTO, RPO, failover, dependencies, backups, last review/test dates.
```
