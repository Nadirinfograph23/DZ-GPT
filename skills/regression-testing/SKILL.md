---
name: regression-testing
description: Design and run focused regression tests for DZ-GPT changes, especially route precedence and preservation of programmed answers and specialist features. Use before creating a PR or release.
---

# DZ-GPT Regression Testing

This skill is development-time guidance only; it describes checks for coding agents and is not a runtime feature.

## Test strategy

- Test the new positive intent and nearby negative intents that must not match.
- Test route precedence, not just helper functions. A correct classifier is insufficient if a different route intercepts first.
- Prefer deterministic fixtures and mocked network responses. Do not make routine CI depend on unstable public search providers.
- Assert response shape and metadata as well as visible answer text where relevant.
- Test failure paths: empty results, timeouts, malformed upstream data, HTTP errors, and fallback behavior.
- Test Arabic, Algerian Darija, French, and English when the feature is multilingual.

## Mandatory protected regressions

When Worker routing or prompts change, run and preserve relevant tests for:
- Programmed/static answers and model identity.
- Health and doctor-search routes.
- Sports matchday and current fixtures.
- Live research and current-officeholder verification.
- Maps/place search, weather, currency, and news.
- YouTube insight/video discussion.
- Orion Android app intent and download streaming.
- DZTube playback/download fallback and radio filters.
- Chat question/answer copy interaction.
- Web Builder flows if shared UI or project infrastructure is changed.

## Repository checks

Use the scripts already defined in `package.json`; do not silently replace or shorten the build script. Run:
- Focused test files for the touched feature.
- `npm run build` (including the repository's full test chain, TypeScript build, and Vite build).
- `npx wrangler deploy --dry-run` or the repository's established dry-run command for Worker changes.
- Relevant GitHub Actions checks after pushing the branch.

## Release boundary

A passing test suite permits review; it does not authorize merge or production deployment. Keep the PR isolated and wait for explicit release approval.
