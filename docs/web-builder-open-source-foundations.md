# DZ Web Builder — Open-source foundations and integration policy

Updated: 2026-12-02

This document records the public repositories reviewed for the Web Builder improvement. The goal is to learn from strong open-source patterns while keeping DZ Agent's existing Cloudflare Worker, provider chain, routes, and current HTML preview/export flow intact.

## Repositories reviewed

| Repository | License / status checked | Useful patterns | Integration decision |
|---|---|---|---|
| [buildingopen/openpage](https://github.com/buildingopen/openpage) | MIT, stated in its README | JSON-first site schema, reusable blocks and variants, theme tokens, visual editing, HTML export | Architectural reference for a future structured project format. Do not replace the current renderer in this phase. |
| [masondevx/orbynadmin](https://github.com/masondevx/orbynadmin) | MIT, stated in its README | Broad admin/dashboard page patterns, responsive layouts, theme customizer, light/dark support | Use as a reference for dashboard/CRM/healthcare/real-estate/logistics templates; do not copy whole application pages into the runtime. |
| [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | MIT, repository license | Accessible composable components, registry model for UI, blocks, hooks, utilities, pages, tokens and docs | Reference for component quality and a future curated component registry. Current builder output remains standalone HTML. |
| [simonjoshi/agent-skills — ui-ux-pro-max](https://github.com/simonjoshi/agent-skills) | Public skill content reviewed; no code imported | Industry-aware design systems, palettes, typography, responsive UX, accessibility and interaction checks | Translate general quality guidance into DZ Agent's own prompt layer. Do not vendor the skill package or claim its license. |
| [Amery2010/open-builder](https://github.com/Amery2010/open-builder) | GPL-3.0, stated in its README | Prompt-based file editing, live preview, project history, multi-framework starters and skill discovery | Reference workflow only. No code copied or dependency added because its GPL-3.0 obligations need a separate compatibility decision. |
| [Ludvig-Hedin/Weblab](https://github.com/Ludvig-Hedin/Weblab) | Repository describes itself as under development | Visual-first editing tied to real React project code | Monitor only; not selected as a production foundation while its README labels it under development. |

## Quality principles adopted in DZ Agent

1. Design around the user's industry and primary task rather than applying one SaaS template to every project.
2. Keep a consistent design system: typography, spacing, colors, radii, borders, and icon language.
3. Treat accessibility, mobile behavior, keyboard navigation, and reduced-motion support as quality requirements.
4. Make controls real: no dead buttons, invented testimonials, fake metrics, or unlabelled demo data.
5. Preserve existing project sections and behavior during prompt-based edits unless the user explicitly asks to change them.
6. Keep the current generated HTML preview/export workflow stable while building toward structured, editable project data in a later phase.

## Current implementation scope

- Expanded the industry presets in Web Builder.
- Added a prompt-based edit flow that sends the existing HTML plus the user's requested change to the existing DZ Agent builder route.
- Edits use a dedicated request source so they bypass the complex full-rebuild pipeline and the generic programming-code execution route.
- Project saves can update an existing project ID, record up to three prior HTML snapshots, and restore the latest prior snapshot from My Projects.
- Project data remains in browser localStorage in this phase. It is available when returning to the same browser/device; cross-device/account sync is not claimed or implemented here.
- No external runtime dependency or paid API was added.

## Future architecture direction (not implemented in this phase)

The most maintainable long-term design is a typed project document (pages, sections/blocks, theme tokens, assets, routes, interactions, and metadata) as the source of truth. The visual editor and AI prompt editor should both update that document through validated operations (add/update/remove/reorder), then render and export from it. This reduces destructive full-file rewrites and enables reliable diffs, undo/redo, version history, and multi-page projects.

Before adding React/Next/Vue project generation or a full-stack backend builder, define an explicit project file model, dependency/runtime sandbox, build validation, and export/deploy pipeline. Do not advertise backend/database functionality until those paths exist and are tested.
