---
name: cloudflare-worker-review
description: Review or change Cloudflare Worker code in DZ-GPT with streaming, request isolation, bindings, timeouts, and deployment-safety checks. Use for workers/entry.js, Worker modules, and wrangler configuration.
---

# Cloudflare Worker Review

This skill is development-time guidance only; it is not a Worker runtime module, executable tool, or user-facing prompt.

A project-specific review checklist informed by Cloudflare's official `workers-best-practices` skill:
https://github.com/cloudflare/skills/tree/main/skills/workers-best-practices

## Project baseline

- Treat the repository's installed Wrangler version, `wrangler.toml`, compatibility date/flags, generated types, and existing Worker patterns as authoritative for this change.
- Do not upgrade Node, Wrangler, dependencies, compatibility dates, bindings, or deployment configuration as incidental cleanup.
- The production service is the Cloudflare Worker. Do not infer that a domain connection to another platform means that platform owns the Worker runtime.

## Review checklist

- Keep request-specific state local to the request; do not store mutable user/request data in module-level variables.
- Stream large or unbounded response bodies. Avoid buffering downloads or media with `arrayBuffer()` / `text()` unless the content is known to be small and bounded.
- Await work that affects the response. For intentional background work, attach it to the request lifetime with `ctx.waitUntil()`.
- Preserve method, status, headers, CORS behavior, and response JSON shape unless the task explicitly changes them.
- Use explicit timeouts and bounded retries for outbound fetches. Avoid unbounded fan-out and retry loops.
- Validate URLs, protocols, hosts, redirects, and content types before proxying or consuming external resources.
- Never put credentials in source files, prompts, logs, or client responses. Use existing Worker bindings/secrets.
- Use Web Crypto for security-sensitive randomness and hashing.
- Keep error handling explicit; do not hide failures behind silent success or stale fallback data.
- Do not add a Worker binding or Cloudflare product without verifying its availability in the current configuration.

## Verification

For Worker changes:
1. Run focused Worker tests.
2. Run the full repository build and type checks.
3. Run Wrangler dry-run using the repository's current configuration.
4. Inspect the generated diff and ensure unrelated UI, download, and agent modules were not changed.
5. Do not deploy from this skill. Deployment is a separate, explicitly approved release action.

## Upstream reference

Cloudflare Workers best practices:
https://github.com/cloudflare/skills/blob/main/skills/workers-best-practices/SKILL.md
