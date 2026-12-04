# DZ-GPT — حالة المشروع

> **آخر تحديث:** 29 يوليو 2026

---

## Git & Deployment

| العنصر | القيمة |
|--------|--------|
| **الفرع النشط** | `devin/1774405518-init-dz-gpt` ← كل التحديثات هنا فقط |
| **Repo** | `https://github.com/Nadirinfograph23/DZ-GPT` |
| **Vercel** | https://dzagent.app — Project ID: `prj_HxCYjJS18MnAX0M9Qp57OhY0rfC5` |
| **Cloudflare Pages** | مربوط بنفس الـ Repo — يُنشر تلقائياً عند كل push |
| **Deploy Hook** | مربوط بالفرع — يُطلق تلقائياً عند كل push |

> 🚨 لا تعديل على `main` أبداً. `git commit/push` مقيّد — نستخدم `scripts/deploy.py` فقط.

### إعداد Cloudflare Pages (مرة واحدة فقط)
1. Cloudflare Dashboard → Pages → Create a project → Connect to Git → اختر `DZ-GPT`
2. Framework preset: **Vite** | Build command: `npm run build` | Output: `dist`
3. **Environment variables** → أضف كل الأسرار التالية (نفس قيم Replit Secrets):
   - `AI_API_KEY`, `GEMINI_API_KEY`, `MISTRAL_API_KEY`, `NVIDIA_API_KEY`
   - `COHERE_API_KEY`, `OPENROUTER_API_KEY`, `HF_TOKEN`, `OPENWEATHER_API_KEY`
   - `GITHUB_TOKEN`, `VERCEL_TOKEN`, `SESSION_SECRET`
   - `CF_ACCOUNT_ID`, `CF_API_TOKEN`, `CF_SECRET_ACCESS_KEY`, `CF_S3_ENDPOINT`
4. Branch: `devin/1774405518-init-dz-gpt` ← نفس الفرع النشط

---

## 🚀 قاعدة النشر الإلزامية — بعد كل مهمة

### الطريقة المثلى: `scripts/deploy.py` (Git Data API)

```bash
# ملف واحد أو أكثر — server.js افتراضياً
python3 scripts/deploy.py "وصف التعديل"

# ملفات محددة
python3 scripts/deploy.py "feat: وصف" server.js src/pages/X.tsx lib/y.js
```

**الآلية:** blob → tree → commit → ref update → Vercel deploy hook تلقائياً
- ✅ لا حد لحجم الملف (Git binary protocol — أسرع من base64 Contents API)
- ✅ لا تعارض في التاريخ (يبني دائماً على HEAD الحالي بالـ remote)
- ✅ Vercel يُطلَق تلقائياً بعد نجاح GitHub
- ✅ رسائل واضحة مع SHA لكل خطوة

### Deploy Hook مباشر (لتشغيل Vercel بدون رفع ملفات)
```bash
curl "https://api.vercel.com/v1/integrations/deploy/prj_HxCYjJS18MnAX0M9Qp57OhY0rfC5/ul5gBfG4Af"
```

---

## 🔑 Secrets (Replit)

| المتغير | الحالة |
|---------|--------|
| `AI_API_KEY` (Groq) | ✅ |
| `GEMINI_API_KEY` | ✅ حصة مجانية |
| `MISTRAL_API_KEY` | ✅ |
| `NVIDIA_API_KEY` | ✅ |
| `COHERE_API_KEY` | ✅ |
| `OPENROUTER_API_KEY` | ✅ |
| `HF_TOKEN` | ✅ |
| `OPENWEATHER_API_KEY` | ✅ |
| `GITHUB_TOKEN` | ✅ |
| `VERCEL_TOKEN` | ✅ |
| `DEEPSEEK_API_KEY` | ⚠️ رصيد فارغ |
| `GOOGLE_API_KEY` / `GOOGLE_CSE_ID` | ⚠️ API_KEY_SERVICE_BLOCKED |

---

### Cloudflare Workers AI — DZ Agent

- The chat router can optionally use Cloudflare Workers AI through the OpenAI-compatible endpoint.
- In Cloudflare Dashboard → Workers & Pages → dzagent → Settings → Variables and Secrets, configure:
  - `CF_ACCOUNT_ID` — ordinary text variable containing the Cloudflare account ID.
  - `CF_API_TOKEN` — secret containing a Cloudflare API token with **Account → Workers AI → Read** permission.
  - `CF_AI_MODELS` — optional comma-separated model IDs; defaults are `@cf/meta/llama-3.3-70b-instruct-fp8-fast,@cf/qwen/qwen3.8-27b,@cf/openai/gpt-oss-120b`.
- The API token must remain a Worker secret. Never put it in client-side variables, source files, GitHub commits, or chat messages.
- Billing and inference quotas are controlled by the Cloudflare account; do not describe these models as unlimited or necessarily free.
- If the variables are absent, the router skips Cloudflare and preserves the existing provider chain.

## ⚠️ مشاكل قيد الحل

| الأولوية | المشكلة | الحل |
|---------|---------|------|
| 🔴 | Google CSE مقيّد | Google Cloud Console → Credentials → رفع قيد Custom Search API |
| 🟡 | DeepSeek رصيد فارغ | شحن على platform.deepseek.com |
| 🟡 | Groq مفتاح واحد فقط | إضافة `AI_API_KEY_2`→`AI_API_KEY_10` |

---

## 🗺️ مسارات الصفحات

| المسار | الصفحة |
|--------|--------|
| `/` أو `/dz-agent` | DZAgent.tsx — الرئيسية |
| `/agent` | DZAgentV3.tsx — Agent Manus |
| `/dz-chat` أو `/dzchat` | DZChat.tsx |
| `/quran` | AIQuran.tsx |
| `/dz-tube` | DZTube.tsx |
| `/stats` | DZStats.tsx |
| `/tools` | DZTools.tsx — CV + مخطط + قانوني |

---

## 📡 API Endpoints الرئيسية

| Method | Path | الوصف |
|--------|------|-------|
| POST | `/api/dz-agent-chat` | المحادثة الرئيسية |
| POST | `/api/dz-agent-v4/smart` | V4 PRO — كود + صور + رسوم |
| POST | `/api/dz-agent/github/smart-push` | Push → PR → Vercel |
| POST | `/api/dz-agent/github/pages/deploy` | GitHub Pages engine |
| POST | `/api/dz-agent/thinking-trace` | 6-role deliberation SSE |
| GET  | `/api/health` | حالة السيرفر |
| WS   | `/ws/chat` | WebSocket DZ Chat |

---

## 🏗️ هيكل المشروع (المختصر)

```
DZ-GPT/
├── server.js          ← Express + WebSocket (19000+ سطر)
├── api/index.js       ← Vercel serverless entry
├── scripts/
│   └── deploy.py      ← سكريبت النشر المثالي (Git Data API)
├── src/
│   ├── pages/         ← DZAgent, DZChat, AIQuran, DZTube, DZStats, DZTools
│   ├── components/    ← DZChatBox, DZDashboard, VoicePanel
│   └── styles/        ← CSS لكل صفحة
├── lib/
│   ├── ai-router/     ← 6 مزودين + circuit breaker
│   ├── dz-v2/ → v5/   ← طبقات الذكاء المتراكمة
│   ├── github-pages/  ← GitHub Pages engine
│   └── resilience.js  ← semaphore + circuit breaker
├── modules/           ← clone-engine, dz-maps, youtube_insight
├── dialect/           ← محرك الدارجة الجزائرية
└── data/              ← dz_dialect.json, dz_learned.json
```

---

## User Preferences

- بعد كل مهمة: `python3 scripts/deploy.py "وصف"` ← Vercel يتحدث تلقائياً ← إبلاغ المستخدم
- الفرع النشط الوحيد: `devin/1774405518-init-dz-gpt`
- لا `main`، لا `git push` مباشر — `scripts/deploy.py` فقط
- Node 20 | Python 3.11 | Port 5000
- `npm run dev` ← يشغّل `node server.js`
- إشعار التحديث على الموقع المباشر إلزامي بعد كل مهمة — يظهر تلقائياً عبر `/api/version` (polling كل 45 ثانية) بمجرد اكتمال deploy Vercel؛ المصدر الأول على Vercel: `VERCEL_GIT_COMMIT_SHA` (يتغير بكل deploy تلقائياً)
- أسماء الأسرار في Replit: `GITHUB_TOKEN` و`VERCEL_TOKEN` (ويقبل `scripts/deploy.py` أيضًا الأسماء القديمة للتوافق)


### Azure AI Foundry — optional model provider

- The router can optionally use Azure AI Foundry through its OpenAI-compatible Chat Completions endpoint.
- Configure these values as server-side Worker/runtime variables (never in browser code):
  - `AZURE_AI_ENDPOINT` — HTTPS resource endpoint, for example `https://YOUR-RESOURCE.openai.azure.com` or the supported Foundry resource endpoint. The router adds `/openai/v1` when it is not already present.
  - `AZURE_AI_API_KEY` — API key for that Foundry resource (or `AZURE_INFERENCE_CREDENTIAL` as an alias).
  - `AZURE_AI_MODELS` — comma-separated names of model deployments you have actually created in Foundry. The router rotates the starting deployment between requests and tries the others after a failure.
- Deployments and inference are subject to the Azure subscription, region, model availability, quotas, and billing. An endpoint/key without at least one deployment name does not activate this provider.
- The provider is optional and skipped automatically when any required setting is missing. Existing providers and programmed answers remain unchanged.
- Never commit or share API keys in Git, frontend variables, logs, or chat messages.


### Gemini model lifecycle and native Cloudflare AI binding

- Gemini defaults now use `gemini-3.8-flash` and `gemini-3.1-flash-lite`, with optional `GEMINI_MODELS` comma-separated overrides. The router rotates the starting model between requests, retries other configured models on errors or empty responses, and reports the model that actually answered.
- Cloudflare Workers AI uses the native `env.AI` binding first. Wrangler configures it as `[ai] binding = "AI"`; the Worker passes the binding only into the server-side router. No separate Cloudflare API token is required for this path. The REST token path remains as a compatibility fallback.
- Workers AI defaults use the current zero-data-retention GLM-4.7 Flash and Gemma 4 26B A4B models to conserve the free daily neuron allowance. The quota is limited and shared across the account; this is a backup, not unlimited inference.


### Gemini model lifecycle and native Cloudflare AI binding

- Gemini now rotates between `gemini-3.8-flash` and `gemini-3.1-flash-lite`; set `GEMINI_MODELS` to override with comma-separated model IDs. The router tries other configured models after errors or empty responses and reports the model that actually answered.
- Cloudflare Workers AI prefers the native `env.AI` binding, configured in `wrangler.toml` as `[ai] binding = "AI"`. This path requires no Cloudflare API token in the Worker. The REST-token path remains only as a compatibility fallback for non-Worker hosts.
- The Worker passes the binding to the server-side router only. Default Workers AI models favor smaller models first to conserve the daily free neuron allowance; this quota is limited and shared across the account.


### Cloudflare AI Gateway protection

- The production Cloudflare account now has a free AI Gateway named `dzagent-ai`, configured with a sliding limit of 120 inference requests per 60 seconds, response caching disabled, and prompt/response log collection disabled.
- Native Workers AI requests are routed through this gateway using `skipCache: true` and `collectLog: false`. This protects the Workers AI fallback from bursts without caching private chat context or retaining prompts/responses. Requests rejected by the gateway continue through the router's existing provider fallback chain.


### Cloudflare client IP and per-user throttling

- `workers/entry.js` now resolves the visitor address from Cloudflare's trusted `CF-Connecting-IP` header and uses it for the bridged Express socket and forwarded IP header.
- This prevents all visitors from appearing as `127.0.0.1` to Express rate limiters. Existing per-user AI limits now apply to the actual visitor IP rather than a shared internal address.
- The resolver validates header characters and falls back safely to `127.0.0.1` when no usable address is available.


### NVIDIA NIM free endpoint model rotation

- The existing `NVIDIA_API_KEY` now rotates across NVIDIA's currently listed free API endpoints: `nvidia/nemotron-3.5-lightning-30b-a3b`, `nvidia/nemotron-3-ultra-550b-a55b`, and `nvidia/nemotron-3.5-bolt-e4b`.
- Set `NVIDIA_MODELS` to override the comma-separated model list. If a model returns an error or empty output, the router tries the next configured model; the next request starts from the next model.
- This reuses the existing NVIDIA key; no new account or secret is required. NVIDIA's free endpoint quotas and terms still apply.


### Cloudflare GLM-4.7 Flash fallback tuning

- The native Workers AI model pool starts with `@cf/zai-org/glm-4.7-flash`, followed by smaller Llama fallbacks.
- GLM-4.7 Flash has multilingual support, a 131K context window, function calling, reasoning, and zero data retention. The router disables its default reasoning mode for ordinary chat to prevent spending the small free daily neuron allowance on hidden reasoning tokens before producing visible text.
- The GLM model is listed as available on the Workers Free plan. Daily Workers AI allowance is 10,000 neurons shared across the account; once exhausted, the router falls back to the other providers.


### Scheduled production health monitoring

- `.github/workflows/dzagent-production-health-monitor.yml` checks the live homepage, system-health endpoint, and AI-router health endpoint every 15 minutes, with manual dispatch available.
- The check requires the native Cloudflare Workers AI provider and at least two configured providers to be available. It reports only provider names and non-secret health metrics; it does not send prompts, consume inference quota, or deploy code.
- GitHub Actions failure notifications can alert repository watchers when the site or provider readiness degrades.


- NVIDIA reasoning is disabled on the Lightning and Bolt models and set to `none` on Ultra, so the free endpoint does not spend the answer budget on hidden reasoning before returning visible text.


### OpenRouter free-tier quota and privacy controls

- The existing OpenRouter key now uses the current free-model catalog and rotates one explicit free model per request. The auto-free route also makes only one request. This avoids exhausting the shared 50/day free-model quota by trying a long list after one failure.
- The Free plan does not include data-policy-based routing, so the integration does not send that unsupported parameter. Treat OpenRouter free models as non-confidential and keep sensitive conversations on providers with suitable data terms.


- Note: Gemini's free tier is limited by project/model quotas and Google states that free-tier content may be used to improve its products. Do not route confidential or sensitive user content through a free-tier Gemini project; the router still falls back to other providers when its quota or access is unavailable.


- Cloudflare Workers AI requests use `rejectIfBusy: true`, so temporary capacity queues return quickly and the router can move to Gemini/NVIDIA/OpenRouter/keyless fallbacks instead of holding a user request in a long queue.


### Free-plan hard limits and operational expectations

- Cloudflare Workers Free permits 100,000 Worker requests per day; Workers AI includes 10,000 neurons per day, shared by all Workers AI models in the account. Requests after the daily neuron allowance is exhausted fail, and the router falls back to other providers.
- OpenRouter Free model variants are limited to 20 requests/minute and 50 requests/day on an unfunded free account. Failed attempts count toward the daily cap. The router now makes one request per OpenRouter provider attempt and rotates models across later requests.
- Gemini Free model quotas are project/model-specific and may be restricted by account/region. Google states Free-tier content may be used to improve products; use an appropriate paid/private tier for confidential data.
- These are upstream/platform limits, not token counts that can be increased by adding API keys. No code can guarantee unlimited free inference.
