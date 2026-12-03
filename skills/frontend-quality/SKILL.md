---
name: frontend-quality
description: Review DZ-GPT React interfaces for responsive layout, accessibility, loading/error states, and consistent interaction without changing backend behavior. Use for dashboard, chat, DZTube, Orion Store, and Web Builder UI work.
---

# Frontend Quality Review

This skill is development-time guidance only; it does not alter the live interface or execute inside the Worker.

This skill adapts the review workflow of Vercel's `web-design-guidelines` skill to this project's mobile-first interface:
https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines

## Review checklist

- Inspect the actual component, styles, route, and existing UI tests before editing.
- Preserve current props, callback contracts, API payloads, state ownership, and persisted user data.
- Check narrow Android viewport widths first; avoid horizontal overflow, clipped floating controls, and hidden primary actions.
- Ensure touch targets are comfortably usable and controls have clear labels and focus states.
- Use semantic buttons/links and keyboard-accessible interactions.
- Provide distinct loading, empty, error, and success states. Do not show fake success when a request failed.
- Keep text readable in Arabic RTL, French, and English; verify mixed-direction numbers, URLs, and code.
- Avoid replacing working data cards, navigation, playback, download, or search logic as part of visual polish.
- Respect reduced-motion preferences and avoid animations that block interaction.
- Reuse the existing design tokens and component patterns instead of introducing a parallel design system.

## Validation

- Add or update focused UI tests for the interaction being changed.
- Run existing UI/regression tests and the full build.
- If a browser is available, test the live rendered state at a mobile viewport and inspect console/network failures.
- Report what was not tested. A screenshot alone does not prove an interaction works.

## Upstream reference

Vercel web interface guidelines:
https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md

The upstream skill may fetch a moving rules file. For reproducible project reviews, inspect and record the exact upstream commit before adopting any changing rule set.
