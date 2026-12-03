# DemoLab skill adaptation for DZ Agent

This document records a narrow, reviewed adaptation of two skills from
[google-gemini/demolab](https://github.com/google-gemini/demolab):

- `deep-research`: https://github.com/google-gemini/demolab/blob/main/skills/deep-research/SKILL.md
- `gemini-frontend-design`: https://github.com/google-gemini/demolab/blob/main/skills/gemini-frontend-design/SKILL.md

The source repository declares Apache-2.0 licensing. DZ-GPT does not vendor the
original skill files, scripts, prompts wholesale, or add a runtime dependency.
Only selected workflow principles are rewritten for the existing architecture.

## Applied scope

### Deep research

- Applies only to the existing `POST /api/agent/deep` and `GET /api/agent/deep` pipeline.
- General research questions are decomposed by the existing planner into up to
  three focused tracks and retrieved in parallel through the existing search
  router.
- Results are deduplicated/ranked and rendered with source links and citations.
- A lightweight critique flags thin source diversity; it does not fabricate
  evidence or block the response.
- Existing news, GitHub, builder, normal chat, static programmed answers,
  specialized agents, and their routes remain separate.

### Frontend design

- Applies only to the prompt assembled by `src/pages/DZWebBuilder.tsx`.
- Adds guidance for bespoke visual direction, purpose-first opening screens,
  typography, accessible contrast, responsive layouts, purposeful motion,
  working interactions, and a pre-delivery quality checklist.
- Existing style presets, feature selections, HTML output contract, clone flow,
  project saving, preview, and export behavior are retained.

## Safety and rollback

- No new package, provider, API key, service, or external network call is added.
- The ordinary chat/search request path is not modified.
- Rollback by reverting the commits in this feature branch (or closing the PR);
  no data migration or Cloudflare binding change is required.
- Run `npm run build` to execute the added regression test together with the
  existing project test suite.

## License and attribution

Adapted ideas are attributed to Google Gemini DemoLab. See the source repository
for the full Apache-2.0 license and notices:
https://github.com/google-gemini/demolab
