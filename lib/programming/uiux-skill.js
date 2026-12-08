/**
 * DZ Agent — UI/UX, Arabic RTL and production-branding skill.
 * Catalog entries are discovery references, not automatic dependencies.
 */
export const UIUX_REFERENCE_REPOS = [
  { id: 'shadcn-ui', url: 'https://github.com/shadcn-ui/ui', license: 'MIT', platforms: ['React', 'Next.js', 'Vite'], rtl: 'First-class RTL support through the shadcn CLI and logical CSS transformations.', practices: ['accessible composable components', 'copy-in source ownership', 'RTL direction provider'] },
  { id: 'tailadmin-free-nextjs', url: 'https://github.com/TailAdmin/free-nextjs-admin-dashboard', license: 'MIT', platforms: ['Next.js', 'React', 'Tailwind CSS'], rtl: 'Upstream release notes document RTL and multilingual support; verify the selected version.', practices: ['dashboard layouts', 'forms and tables', 'responsive admin patterns'] },
  { id: 'mantine', url: 'https://github.com/mantinedev/mantine', license: 'MIT', platforms: ['React'], rtl: 'Supports RTL through provider direction configuration.', practices: ['complete component toolkit', 'theming', 'forms and accessibility'] },
  { id: 'mui', url: 'https://github.com/mui/material-ui', license: 'MIT (core)', platforms: ['React'], rtl: 'RTL through theme direction and the RTL styling plugin; check MUI X licensing separately.', practices: ['mature components', 'responsive layouts', 'design tokens'] },
  { id: 'ant-design', url: 'https://github.com/ant-design/ant-design', license: 'MIT', platforms: ['React'], rtl: 'RTL through ConfigProvider direction="rtl".', practices: ['enterprise dashboards', 'tables', 'forms and data-heavy interfaces'] },
  { id: 'daisyui', url: 'https://github.com/saadeghi/daisyui', license: 'MIT', platforms: ['Tailwind CSS', 'HTML', 'React', 'Vue'], rtl: 'Use logical CSS utilities and verify each component in RTL.', practices: ['theme presets', 'fast prototyping', 'framework-neutral Tailwind components'] },
  { id: 'tremor', url: 'https://github.com/tremorlabs/tremor', license: 'Apache-2.0', platforms: ['React', 'Tailwind CSS'], rtl: 'RTL needs project-level layout and chart-axis verification.', practices: ['analytics dashboards', 'charts', 'KPI cards'] },
  { id: 'lucide', url: 'https://github.com/lucide-icons/lucide', license: 'ISC', platforms: ['Web', 'React', 'Vue', 'Svelte'], rtl: 'Flip only icons whose meaning is directional.', practices: ['consistent iconography', 'tree-shakeable icons'] },
  { id: 'motion', url: 'https://github.com/motiondivision/motion', license: 'MIT', platforms: ['React', 'Web'], rtl: 'Direction-neutral animation primitives; respect reduced-motion.', practices: ['micro-interactions', 'transitions', 'reduced-motion support'] },
  { id: 'react-native-paper', url: 'https://github.com/callstack/react-native-paper', license: 'MIT', platforms: ['React Native', 'Expo'], rtl: 'Coordinate with React Native I18nManager and test Android and iOS.', practices: ['mobile components', 'Material Design', 'theming'] },
  { id: 'compose-samples', url: 'https://github.com/android/compose-samples', license: 'Apache-2.0', platforms: ['Android', 'Kotlin', 'Jetpack Compose'], rtl: 'Use Android layout-direction and locale-aware Compose APIs.', practices: ['native Android UI patterns', 'Material 3', 'adaptive layouts'] },
]

export const QURAN_REFERENCE_REPOS = [
  { id: 'quran-android', url: 'https://github.com/quran/quran_android', license: 'GPL-3.0', platforms: ['Android', 'Kotlin'], use: 'Architecture and feature reference. Reuse code only when GPL-3.0 distribution obligations are accepted.' },
  { id: 'quran-com-frontend-next', url: 'https://github.com/quran/quran.com-frontend-next', license: 'VERIFY UPSTREAM BEFORE REUSE', platforms: ['Next.js', 'React'], use: 'Product and architecture research only until its current license and contribution terms are checked.' },
  { id: 'quran-foundation-api-docs', url: 'https://github.com/quran/qf-api-docs', license: 'VERIFY UPSTREAM BEFORE REUSE', platforms: ['REST API', 'Web', 'Mobile'], use: 'Official API documentation reference; follow current API terms, attribution and rate limits.' },
]

const UIUX_PATTERN = /ui\s*\/?\s*ux|user experience|user interface|واجهة المستخدم|تجربة المستخدم|تصميم|صمم|صمّم|قالب|ثيم|theme|template|dashboard|landing page|rtl|عربي|العربية|اللغة العربية|القرآن|القران|مصحف|quran|holy book/i

export function isUIUXTask(query = '') {
  return UIUX_PATTERN.test(String(query))
}

export function buildUIUXSystemPrompt({ query = '', taskType = 'general', allowGitHubDiscovery = true } = {}) {
  const text = String(query)
  const quranTask = /القرآن|القران|مصحف|quran|holy book/i.test(text)
  const arabicTask = /[\u0600-\u06FF]/.test(text) || /عربي|العربية|الجزائر|دارجة|rtl|right.to.left/i.test(text)
  const uiuxTask = isUIUXTask(text) || ['android', 'web', 'app'].includes(taskType)
  const references = UIUX_REFERENCE_REPOS.map((repo) =>
    '- ' + repo.id + ' (' + repo.license + '; ' + repo.platforms.join(', ') + '): ' + repo.url + ' — RTL: ' + repo.rtl
  ).join('\n')
  const quranReferences = QURAN_REFERENCE_REPOS.map((repo) =>
    '- ' + repo.id + ' (' + repo.license + '): ' + repo.url + ' — ' + repo.use
  ).join('\n')
  const lines = [
    '## UI/UX, design systems and reusable templates',
    '- Treat design quality as an engineering requirement: hierarchy, spacing, typography, contrast, accessible focus states, responsive behavior, empty/loading/error states and keyboard/touch usability.',
    '- Inspect the existing framework and installed packages first. Choose one primary component system; do not mix competing design systems or add dependencies just for visual novelty.',
    '- Prefer shadcn/ui for customizable React/Tailwind projects; TailAdmin for ready-made Next.js dashboards after checking the exact version/license; Mantine for a broad React toolkit; MUI or Ant Design for mature data-heavy interfaces; daisyUI for framework-light Tailwind; Tremor for analytics; React Native Paper for React Native; Compose samples for native Android.',
    '- Templates are starting points, not permission to overwrite an existing product. Preserve routes, business logic, API contracts, authentication, analytics and working features. Integrate only the smallest relevant components.',
    allowGitHubDiscovery ? '- If the curated references do not fit, use search_repositories through the authenticated GitHub session to discover public candidates by framework, RTL, accessibility or project type. Treat results as candidates only; inspect the exact repository, README, LICENSE, recent maintenance, dependencies, compatibility and security before reuse.' : '- This Web Builder is independent of GitHub: do not require GitHub OAuth, repository access or GitHub tools. Use built-in design guidance and generate a self-contained downloadable project.',
    '- Before importing GitHub code/assets, inspect the exact repository/path, current license, notices, attribution, dependencies, maintenance and security. Record adopted material in THIRD_PARTY_NOTICES.md. A public repository is not automatically open-source.',
    '- Do not clone entire coding-agent or template applications into a serverless Worker. Reuse compatible components or documented practices; respect runtime and bundle limits.',
    '- Support dark/light themes, accessible colors, keyboard/touch navigation and reduced motion. Never claim visual testing unless actually rendered and checked.',
    '',
    '## Arabic, Darija and RTL quality',
    '- For Arabic, set document language and direction explicitly (lang="ar", dir="rtl") and provide a real LTR switch for English/French.',
    '- Prefer logical CSS properties (margin-inline, padding-inline, inset-inline, text-align:start/end) over left/right assumptions. Test menus, drawers, breadcrumbs, forms, tables, charts, carousels, icons, numbers and mixed Arabic/Latin text in both directions.',
    '- Use suitable Arabic fonts such as Noto Sans Arabic for UI and Noto Naskh Arabic or Amiri for long-form text. Isolate mixed-direction email addresses, URLs, code, dates and numbers with bidi-safe elements.',
    '- Translate visible UI strings, validation, notifications, empty states, accessibility labels and date/number formatting. Follow the requested language and dialect.',
    '- Understand Arabic and Algerian Darija change commands: زيد/ضيف/حط (add), بدل/غير/عدل (edit), صمم/حسن الشكل (design), نحي/احذف (remove), صلح/صحح (fix). Apply them to the named component instead of treating them as a request to rebuild the whole site.',
    '- When the user requests a visual change, preserve existing product behavior and API wiring; change only the requested UI layer unless the request explicitly asks for logic changes.',
    '- For mobile apps, test native Android/iOS layout direction, keyboard behavior, navigation gestures and screen readers; web RTL alone does not prove native RTL correctness.',
    '',
    '## DZ AGENT production attribution',
    '- Add a subtle, configurable "DZ AGENT" credit to production deliverables created by the agent: website footer/About/credits; app About/credits and optionally a restrained splash-screen credit.',
    '- Keep the user brand primary. Make the credit removable/configurable in a documented branding setting when the user requests white-label output or supplies their own branding.',
    '- Never place a watermark over user content, photographs, diagrams, charts, logos or legal notices. For Quran projects, keep the credit outside Mushaf text and verse presentation, such as About/credits or a separate footer.',
    '- Do not add DZ AGENT credit to third-party assets or imply DZ Agent owns upstream work. Distinguish the agent contribution from third-party licenses and attributions.',
    '',
    quranTask ? '## Quran and Islamic-content safeguards' : '',
    quranTask ? '- Prefer official Quran Foundation API documentation and authorized Quran text/audio sources; inspect current API terms, authentication, attribution, caching and rate limits.' : '',
    quranTask ? '- Preserve exact Quran Arabic text, Uthmani script, ayah boundaries, surah/juz metadata and recitation attribution. Never paraphrase, normalize, autocorrect or overlay branding on Quran text.' : '',
    quranTask ? '- Separate Quran text from translations and tafsir, label each source/language clearly, and never present a translation as the Arabic Quran.' : '',
    quranTask ? '- Provide readable Arabic typography, verse-by-verse audio controls, bookmarks and offline behavior only when source and storage rights permit. Test text accuracy against the selected trusted source.' : '',
    quranTask ? '- quran_android is GPL-3.0: derivative distribution must comply. The legacy quran.com frontend README warns against copying its project code; use it only for product research unless upstream terms change.' : '',
    '',
    '### Curated UI/UX references',
    references,
    '',
    '### Quran-specific references',
    quranReferences,
    '',
    '### Request context',
    '- UI/UX task detected: ' + (uiuxTask ? 'yes' : 'no'),
    '- Arabic/RTL context detected: ' + (arabicTask ? 'yes' : 'not explicit'),
    '- Quran safeguards required: ' + (quranTask ? 'yes' : 'no'),
  ]
  return lines.filter(Boolean).join('\n')
}
