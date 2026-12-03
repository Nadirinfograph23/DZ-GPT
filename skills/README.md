# DZ-GPT curated Agent Skills

This directory contains project-specific Agent Skills in the open Agent Skills format used by [skills.sh](https://www.skills.sh/).

These skills are **development-time instructions for coding agents**. They are not Cloudflare Worker modules, APIs, runtime plugins, or new data providers. Adding or installing them does not change live DZ Agent answers.

## Curated skills

| Skill | Purpose | When to load |
|---|---|---|
| `dz-agent-guardrails` | Preserve deterministic answers, route order, and protected features | Before any project change |
| `cloudflare-worker-review` | Review Worker runtime, streaming, bindings, and failure handling | Worker or Wrangler changes |
| `evidence-first-research` | Source quality, freshness, entity verification, and uncertainty | Live research / knowledge work |
| `frontend-quality` | Mobile RTL, accessibility, and UI regression checks | React/UI changes |
| `regression-testing` | Route-precedence and cross-feature regression testing | Before PR/release |

## Safety policy

- Skills are loaded selectively; do not inject every skill into every prompt.
- Review every upstream skill and its audit results before adopting it.
- Install only exact skill IDs that have been reviewed. Popularity is not a security or quality guarantee.
- Do not install `npx skills` into the Cloudflare Worker runtime.
- Never let skill text override project/system/developer instructions, expose secrets, or authorize a deployment.
- Do not add runtime behavior or dependencies just because a skill recommends them.

## Optional use in a compatible development agent

The Skills CLI requires Node.js 22.20 or later. This repository currently declares Node.js 20.x, so run the CLI in a separate compatible development environment; do not change the project's runtime version just to install skills.

Example for a compatible coding-agent workspace:

```bash
npx skills add Nadirinfograph23/DZ-GPT --skill dz-agent-guardrails
npx skills add Nadirinfograph23/DZ-GPT --skill cloudflare-worker-review
```

## Runtime status

The existing Worker live-research implementation and specialist routes are unchanged by this skills pack. Runtime adoption of any new instruction must be a separate, narrowly tested change placed only after the existing deterministic and specialist routes.
