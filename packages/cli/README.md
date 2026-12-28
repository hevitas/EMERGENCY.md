# `@emergency-spec/cli`

Lint `EMERGENCY.md` files against Containment and Recovery Spec v0.1.

```bash
npx emergency lint .
emergency lint examples --freshness-days 365
emergency lint . --require-file
```

The repository’s [`skills/emergency-md`](../../skills/emergency-md) Agent Skill drafts or reviews documents and then runs this linter. The skill does not generate documents by itself through the CLI.
