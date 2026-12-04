/**
 * AI Router — Capability-Aware Multi-Provider Chain (Intelligence Upgrade)
 *
 * Upgrades over original:
 *   - Capability-aware routing: selects the BEST provider for the task type,
 *     not just the first available one in a fixed order.
 *   - Health-aware: skips providers that failed recently (circuit-breaker lite).
 *   - Latency-aware: prefers fast providers for realtime queries.
 *   - taskHint parameter: 'realtime' | 'multilingual' | 'technical' | 'retrieval' | 'reasoning' | 'general'
 *
 * Provider capability matrix:
 *   OpenAI   — best general reasoning, reliable, moderate latency
 *   Gemini   — best multilingual + long context + intent analysis
 *   Mistral  — lightweight fast generation, good for chitchat/translation
 *   NVIDIA   — technical tasks, structured generation, code
 *   Cohere   — retrieval optimization, reranking, RAG-style tasks
 *   OpenRouter — broad model access, complex reasoning fallback
 *
 * All original exports preserved for backward compatibility.
 */

import http from 'node:http'
import https from 'node:https'
import {
  generateRequestId,
  recordProviderAttempt,
  recordFallbackChain,
  getProviderScores,
  getRouterLogs,
  getRouterDiagnosticSummary,
  resetProviderScore,
} from './diagnostics.js'
import {
  getGroqKeyPool,
  pickGroqKey,
  markGroqSuccess,
  markGroqRateLimit,
  markGroqError,
  groqKeyCount,
} from '../groq-rotation.js'

import { circuitRegistry } from '../resilience.js'
import logger from '../logger.js'
import { tryDahl } from '../dahl-provider.js'
import { callKeylessAI, callKeylessRoute, KEYLESS_PROVIDER_STATUS } from '../keyless-ai.js'

const metrics = {
  calls: 0,
  success: 0,
  failed: 0,
  lastSuccessfulModel: null,
  lastSuccessfulProvider: null,
  lastSuccessAt: null,
}

function recordSuccessfulModel(provider, model) {
  metrics.lastSuccessfulProvider = provider || null
  metrics.lastSuccessfulModel = model || null
  metrics.lastSuccessAt = new Date().toISOString()
}

// ── Circuit breaker helpers — مفوَّضة للسجّل المشترك ─────────────────────────
// server.js يستخدم groqCircuit/deepseekCircuit من resilience.js وهي نفس
// الـ objects هنا — فشل واحد يُحدّث كلا الجانبين في آنٍ معاً.

function _isCircuitOpen(provider) {
  return !circuitRegistry.get(provider).isAvailable()
}

function _recordFailure(provider, reason) {
  circuitRegistry.get(provider).recordFailure(reason)
}

function _recordSuccess(provider) {
  circuitRegistry.get(provider).recordSuccess()
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const FORBIDDEN_SCRIPT_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}\u0900-\u0DFF\uA8E0-\uA8FF\u{A960}-\u{A97F}\u{ABC0}-\u{ABFF}]/gu

function sanitizeOutput(text) {
  if (typeof text !== 'string') return text
  return text
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .replace(FORBIDDEN_SCRIPT_RE, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function validateContent(text) {
  if (!text || typeof text !== 'string') return false
  return sanitizeOutput(text).length >= 5
}

function isTruncated(text) {
  if (!text) return false
  const t = text.trim()
  return t.endsWith('...') || t.endsWith('…') || (t.length > 100 && !t.match(/[.!?؟。\n]$/))
}

async function postJSON(url, headers, body, timeoutMs = 20000) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!r.ok) {
    const err = await r.text().catch(() => '')
    throw new Error(`HTTP ${r.status}: ${err.slice(0, 200)}`)
  }
  return r.json()
}

// ── Provider implementations ──────────────────────────────────────────────────

async function tryReplitAI(messages, max_tokens) {
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) return null
  const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || 'https://api.openai.com/v1'
  const cappedTokens = Math.min(max_tokens, 16384)
  // Use http.request directly to avoid AbortSignal.timeout undici issues
  // Proxy can take 30-35s for large HTML/code generation — use 65s timeout
  const timeoutMs = 65000
  try {
    const content = await new Promise((resolve, reject) => {
      const bodyStr = JSON.stringify({ model: 'gpt-4.1-mini', messages, max_tokens: cappedTokens })
      const url = new URL(baseURL + '/chat/completions')
      const transport = url.protocol === 'https:' ? https : http
      const req = transport.request({
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: url.pathname + url.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'Content-Length': Buffer.byteLength(bodyStr),
        },
        timeout: timeoutMs,
      }, (res) => {
        let raw = ''
        res.on('data', chunk => { raw += chunk })
        res.on('end', () => {
          try {
            const d = JSON.parse(raw)
            resolve(d.choices?.[0]?.message?.content || null)
          } catch { resolve(null) }
        })
      })
      req.on('timeout', () => { req.destroy(); reject(new Error('[stallGuard] timeout after ' + timeoutMs + 'ms')) })
      req.on('error', reject)
      req.write(bodyStr)
      req.end()
    })
    if (validateContent(content)) {
      logger.info('[ai-router] ✓ OpenAI/Replit integration')
      return { content, model: 'openai:gpt-4.1-mini', truncated: isTruncated(content) }
    }
    return null
  } catch (e) {
    logger.warn('[ai-router] OpenAI failed:', e.message)
    throw e
  }
}

let geminiModelCursor = 0

function getGeminiModels() {
  const configured = String(process.env.GEMINI_MODELS || '').split(',').map(model => model.trim()).filter(Boolean)
  return [...new Set(configured.length ? configured : ['gemini-3.8-flash', 'gemini-3.5-flash-lite'])]
}

async function tryGemini(messages, max_tokens) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY
  if (!apiKey) return null
  const systemMsg = messages.find(m => m.role === 'system')
  const conversationMsgs = messages.filter(m => m.role !== 'system')
  const contents = conversationMsgs.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }))
  const body = { contents, generationConfig: { maxOutputTokens: Math.min(max_tokens, 32768) } }
  if (systemMsg) body.systemInstruction = { parts: [{ text: systemMsg.content }] }
  const models = getGeminiModels()
  if (!models.length) return null
  const start = geminiModelCursor++ % models.length
  const rotated = models.slice(start).concat(models.slice(0, start))
  let lastErr = null
  for (const model of rotated) {
    try {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey)
      const data = await postJSON(url, {}, body, 25000)
      const content = data.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('') || null
      if (validateContent(content)) {
        logger.info('[ai-router] Gemini (' + model + ')')
        return { content, model: 'gemini:' + model, truncated: isTruncated(content) }
      }
      lastErr = new Error('Gemini ' + model + ': empty response')
    } catch (e) {
      lastErr = e
      logger.warn('[ai-router] Gemini (' + model + ') failed:', String(e?.message || e).slice(0, 120))
    }
  }
  if (lastErr) throw lastErr
  return null
}
// Exponential backoff sleep helper
function _sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

async function tryGroq(messages, max_tokens) {
  const pool = getGroqKeyPool()
  if (!pool.length) return null

  const tried = new Set()
  const maxAttempts = Math.min(pool.length, 5)
  // Exponential backoff when all keys are cooling: 1s → 2s → 4s (max 3 waits)
  const BACKOFF_DELAYS = [1000, 2000, 4000]
  let backoffIdx = 0

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const apiKey = pickGroqKey()
    if (!apiKey) break

    // If we already tried this key and it's the only one left, backoff and retry
    if (tried.has(apiKey)) {
      if (backoffIdx < BACKOFF_DELAYS.length) {
        const wait = BACKOFF_DELAYS[backoffIdx++]
        logger.warn(`[ai-router] Groq all keys cooling — waiting ${wait}ms before retry (backoff ${backoffIdx}/${BACKOFF_DELAYS.length})`)
        await _sleep(wait)
        continue
      }
      break // exhausted backoff
    }
    tried.add(apiKey)
    const t0 = Date.now()
    try {
      const data = await postJSON(
        'https://api.groq.com/openai/v1/chat/completions',
        { Authorization: `Bearer ${apiKey}` },
        { model: 'llama-3.3-70b-versatile', messages, max_tokens: Math.min(max_tokens, 8192) },
        30000,
      )
      const content = data.choices?.[0]?.message?.content || null
      if (validateContent(content)) {
        markGroqSuccess(apiKey, Date.now() - t0)
        logger.info(`[ai-router] ✓ Groq (attempt ${attempt + 1})`)
        return { content, model: 'groq:llama-3.3-70b-versatile', truncated: isTruncated(content) }
      }
      return null
    } catch (e) {
      const msg = e.message || ''
      if (msg.includes('429') || msg.includes('rate')) {
        markGroqRateLimit(apiKey)
        logger.warn(`[ai-router] Groq attempt ${attempt + 1} rate-limited, trying next...`)
        continue
      }
      markGroqError(apiKey)
      logger.warn('[ai-router] Groq failed:', msg.slice(0, 80))
      throw e
    }
  }
  return null
}

// ── HuggingFace Inference API ─────────────────────────────────────────────────
async function tryHuggingFace(messages, max_tokens) {
  const apiKey = process.env.HF_TOKEN
  if (!apiKey) return null
  try {
    const data = await postJSON(
      'https://router.huggingface.co/v1/chat/completions',
      { Authorization: `Bearer ${apiKey}` },
      { model: 'Qwen/Qwen2.5-72B-Instruct', messages, max_tokens: Math.min(max_tokens, 8192), stream: false },
      25000,
    )
    const content = data.choices?.[0]?.message?.content || null
    if (validateContent(content)) {
      logger.info('[ai-router] ✓ HuggingFace (Qwen2.5-72B)')
      return { content, model: 'huggingface:Qwen2.5-72B-Instruct', truncated: isTruncated(content) }
    }
    return null
  } catch (e) {
    logger.warn('[ai-router] HuggingFace failed:', e.message)
    throw e
  }
}

// ── Groq Coder — qwen-2.5-coder-32b (FREE, replaces DeepSeek for code tasks) ──
async function tryGroqCoder(messages, max_tokens) {
  const pool = getGroqKeyPool()
  if (!pool.length) return null
  const apiKey = pickGroqKey()
  if (!apiKey) return null
  const t0 = Date.now()
  try {
    const data = await postJSON(
      'https://api.groq.com/openai/v1/chat/completions',
      { Authorization: `Bearer ${apiKey}` },
      { model: 'qwen-2.5-coder-32b', messages, max_tokens: Math.min(max_tokens, 8192) },
      25000,
    )
    const content = data.choices?.[0]?.message?.content || null
    if (validateContent(content)) {
      markGroqSuccess(apiKey, Date.now() - t0)
      logger.info('[ai-router] ✓ Groq Coder (qwen-2.5-coder-32b)')
      return { content, model: 'groq:qwen-2.5-coder-32b', truncated: isTruncated(content) }
    }
    return null
  } catch (e) {
    const msg = e.message || ''
    if (msg.includes('429') || msg.includes('rate')) markGroqRateLimit(apiKey)
    else markGroqError(apiKey)
    logger.warn('[ai-router] Groq Coder failed:', msg.slice(0, 80))
    throw e
  }
}

// ── Groq Reasoning — deepseek-r1-distill-llama-70b (FREE, DeepSeek R1 on Groq) ──
async function tryGroqReasoning(messages, max_tokens) {
  const pool = getGroqKeyPool()
  if (!pool.length) return null
  const apiKey = pickGroqKey()
  if (!apiKey) return null
  const t0 = Date.now()
  try {
    const data = await postJSON(
      'https://api.groq.com/openai/v1/chat/completions',
      { Authorization: `Bearer ${apiKey}` },
      { model: 'deepseek-r1-distill-llama-70b', messages, max_tokens: Math.min(max_tokens, 8192) },
      30000,
    )
    const content = data.choices?.[0]?.message?.content || null
    if (validateContent(content)) {
      markGroqSuccess(apiKey, Date.now() - t0)
      logger.info('[ai-router] ✓ Groq Reasoning (deepseek-r1-distill-llama-70b)')
      return { content, model: 'groq:deepseek-r1-distill-llama-70b', truncated: isTruncated(content) }
    }
    return null
  } catch (e) {
    const msg = e.message || ''
    if (msg.includes('429') || msg.includes('rate')) markGroqRateLimit(apiKey)
    else markGroqError(apiKey)
    logger.warn('[ai-router] Groq Reasoning failed:', msg.slice(0, 80))
    throw e
  }
}

// ── OpenRouter Free Tier — rotated free models ───────────────────────────────
const DEFAULT_OPENROUTER_FREE_MODELS = Object.freeze([
  'openrouter/free',
  'google/gemma-3-27b-it:free',
  'qwen/qwen3-235b-a22b:free',
  'deepseek/deepseek-r1-0528:free',
  'deepseek/deepseek-chat-v3-0324:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
  'google/gemma-4-31b-it:free',
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3-ultra-550b-a55b:free',
  'poolside/laguna-m.1:free',
])
let openRouterFreeCursor = 0

function getOpenRouterFreeModels() {
  const configured = String(process.env.OPENROUTER_FREE_MODELS || '')
    .split(',').map(s => s.trim()).filter(Boolean)
  const models = [...new Set([...configured, ...DEFAULT_OPENROUTER_FREE_MODELS])]
  return models.filter(model => model === 'openrouter/free' || model.endsWith(':free'))
}

async function tryOpenRouterFree(messages, max_tokens) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) return null
  const models = getOpenRouterFreeModels()
  if (!models.length) return null
  const start = openRouterFreeCursor++ % models.length
  const rotated = models.slice(start).concat(models.slice(0, start))
  for (const model of rotated) {
    try {
      const data = await postJSON(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://dzagent.app',
          'X-Title': 'DZ-GPT',
        },
        { model, messages, max_tokens: Math.min(max_tokens, 8192), ...(model.includes('lightning') || model.includes('bolt') ? { chat_template_kwargs: { enable_thinking: false } } : {}), ...(model.includes('ultra') ? { reasoning_effort: 'none' } : {}) },
        30000,
      )
      const content = data.choices?.[0]?.message?.content || null
      if (validateContent(content)) {
        logger.info(`[ai-router] ✓ OpenRouter Free (${model})`)
        return { content, model: `openrouter-free:${model}`, truncated: isTruncated(content) }
      }
    } catch (e) {
      logger.warn(`[ai-router] OpenRouter Free (${model}) failed:`, e.message)
    }
  }
  return null
}

// ── DeepSeek API — احتياطي عند توفر رصيد ────────────────────────────────────
async function tryDeepSeek(messages, max_tokens) {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) return null
  try {
    const data = await postJSON(
      'https://api.deepseek.com/v1/chat/completions',
      { Authorization: `Bearer ${apiKey}` },
      { model: 'deepseek-chat', messages, max_tokens: Math.min(max_tokens, 8192) },
      30000,
    )
    const content = data.choices?.[0]?.message?.content || null
    if (validateContent(content)) {
      logger.info('[ai-router] ✓ DeepSeek')
      return { content, model: 'deepseek:deepseek-chat', truncated: isTruncated(content) }
    }
    return null
  } catch (e) {
    logger.warn('[ai-router] DeepSeek failed:', e.message)
    throw e
  }
}

// ── Cerebras — ultra-fast inference ──────────────────────────────────────────
async function tryCerebras(messages, max_tokens, runtimeKey = null) {
  const apiKey = runtimeKey || process.env.CEREBRAS_API_KEY
  if (!apiKey) return null
  try {
    const data = await postJSON(
      'https://api.cerebras.ai/v1/chat/completions',
      { Authorization: `Bearer ${apiKey}` },
      { model: 'gpt-oss-120b', messages, max_tokens: Math.min(max_tokens, 8192) },
      15000,
    )
    const content = data.choices?.[0]?.message?.content || null
    if (validateContent(content)) {
      logger.info('[ai-router] ✓ Cerebras (gpt-oss-120b)')
      return { content, model: 'cerebras:gpt-oss-120b', truncated: isTruncated(content) }
    }
    return null
  } catch (e) {
    logger.warn('[ai-router] Cerebras failed:', e.message)
    throw e
  }
}

// ── SambaNova — fast open-source hosting ─────────────────────────────────────
async function trySambanova(messages, max_tokens) {
  const apiKey = process.env.SAMBANOVA_API_KEY
  if (!apiKey) return null
  try {
    const data = await postJSON(
      'https://api.sambanova.ai/v1/chat/completions',
      { Authorization: `Bearer ${apiKey}` },
      { model: 'Meta-Llama-3.3-70B-Instruct', messages, max_tokens: Math.min(max_tokens, 8192) },
      20000,
    )
    const content = data.choices?.[0]?.message?.content || null
    if (validateContent(content)) {
      logger.info('[ai-router] ✓ SambaNova')
      return { content, model: 'sambanova:Llama-3.3-70B', truncated: isTruncated(content) }
    }
    return null
  } catch (e) {
    logger.warn('[ai-router] SambaNova failed:', e.message)
    throw e
  }
}

// ── Keyless anonymous fallback ───────────────────────────────────────────────
async function tryKeylessAI(messages, max_tokens) {
  const result = await callKeylessAI(messages, max_tokens)
  return result?.content ? { ...result, provider: result.provider || 'keyless' } : null
}

async function tryPollinationsChat(messages, max_tokens) {
  const content = await callKeylessRoute('pollinations-chat', messages, max_tokens)
  return content ? { content, provider: 'pollinations-chat', model: 'pollinations:pollinations-chat' } : null
}

async function tryKeylessText(messages, max_tokens) {
  const content = await callKeylessRoute('pollinations-text', messages, max_tokens)
  return content ? { content, provider: 'pollinations-text', model: 'pollinations:pollinations-text' } : null
}

async function tryMistral(messages, max_tokens) {
  const apiKey = process.env.MISTRAL_API_KEY
  if (!apiKey) return null
  try {
    const data = await postJSON(
      'https://api.mistral.ai/v1/chat/completions',
      { Authorization: `Bearer ${apiKey}` },
      { model: 'mistral-small-latest', messages, max_tokens: Math.min(max_tokens, 8192) },
      20000,
    )
    const content = data.choices?.[0]?.message?.content || null
    if (validateContent(content)) {
      logger.info('[ai-router] ✓ Mistral')
      return { content, model: 'mistral:mistral-small-latest', truncated: isTruncated(content) }
    }
    return null
  } catch (e) {
    logger.warn('[ai-router] Mistral failed:', e.message)
    throw e
  }
}

const DEFAULT_NVIDIA_MODELS = Object.freeze([
  'nvidia/nemotron-3.5-lightning-30b-a3b',
  'nvidia/nemotron-3-ultra-550b-a55b',
  'nvidia/nemotron-3.5-bolt-e4b',
])
let nvidiaModelCursor = 0

function getNvidiaModels() {
  const configured = String(process.env.NVIDIA_MODELS || '').split(',').map(model => model.trim()).filter(Boolean)
  return [...new Set(configured.length ? configured : DEFAULT_NVIDIA_MODELS)]
}

async function tryNvidia(messages, max_tokens) {
  const apiKey = process.env.NVIDIA_API_KEY
  if (!apiKey) return null
  const models = getNvidiaModels()
  if (!models.length) return null
  const start = nvidiaModelCursor++ % models.length
  const rotated = models.slice(start).concat(models.slice(0, start))
  let lastErr = null
  for (const model of rotated) {
    try {
      const data = await postJSON(
        'https://integrate.api.nvidia.com/v1/chat/completions',
        { Authorization: 'Bearer ' + apiKey },
        { model, messages, max_tokens: Math.min(max_tokens, 8192) },
        20000,
      )
      const content = data.choices?.[0]?.message?.content || null
      if (validateContent(content)) {
        logger.info('[ai-router] NVIDIA NIM (' + model + ')')
        return { content, model: 'nvidia:' + model, truncated: isTruncated(content) }
      }
      lastErr = new Error('NVIDIA ' + model + ': empty response')
    } catch (e) {
      lastErr = e
      logger.warn('[ai-router] NVIDIA (' + model + ') failed:', String(e?.message || e).slice(0, 120))
    }
  }
  if (lastErr) throw lastErr
  return null
}
async function tryCohere(messages, max_tokens) {
  const apiKey = process.env.COHERE_API_KEY
  if (!apiKey) return null
  try {
    const systemMsg = messages.find(m => m.role === 'system')
    const chatHistory = messages
      .filter(m => m.role !== 'system')
      .slice(0, -1)
      .map(m => ({ role: m.role === 'assistant' ? 'CHATBOT' : 'USER', message: m.content }))
    const lastUser = [...messages].reverse().find(m => m.role === 'user')
    if (!lastUser) return null
    const body = {
      model: 'command-r-plus-08-2024',
      message: lastUser.content,
      max_tokens: Math.min(max_tokens, 4096),
      chat_history: chatHistory,
    }
    if (systemMsg) body.preamble = systemMsg.content
    const data = await postJSON(
      'https://api.cohere.com/v1/chat',
      { Authorization: `Bearer ${apiKey}` },
      body,
      8000,
    )
    const content = data.text || null
    if (validateContent(content)) {
      logger.info('[ai-router] ✓ Cohere')
      return { content, model: 'cohere:command-r-plus', truncated: isTruncated(content) }
    }
    return null
  } catch (e) {
    logger.warn('[ai-router] Cohere failed:', e.message)
    throw e
  }
}

async function tryOpenRouter(messages, max_tokens) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) return null
  // قائمة fallback مرتبة — يجرب كل نموذج تلقائياً عند الفشل
  const fallbackModels = [
    'google/gemma-4-31b-it:free',
    'google/gemma-4-26b-a4b-it:free',
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'meta-llama/llama-3.3-70b-instruct:free',
  ]
  for (const model of fallbackModels) {
    try {
      const data = await postJSON(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://dzagent.app',
          'X-Title': 'DZ-GPT',
        },
        { model, messages, max_tokens: Math.min(max_tokens, 8192) },
        20000,
      )
      const content = data.choices?.[0]?.message?.content || null
      if (validateContent(content)) {
        logger.info(`[ai-router] ✓ OpenRouter (${model.split('/')[1]})`)
        return { content, model: `openrouter:${model}`, truncated: isTruncated(content) }
      }
    } catch (e) {
      logger.warn(`[ai-router] OpenRouter (${model}) failed:`, e.message)
      continue
    }
  }
  return null
}

// ── Cloudflare Workers AI — OpenAI-compatible inference + model rotation ────
const DEFAULT_CLOUDFLARE_AI_MODELS = Object.freeze([
  '@cf/zai-org/glm-4.7-flash',
  '@cf/meta/llama-3.1-8b-instruct-fp8-fast',
  '@cf/meta/llama-3.2-3b-instruct',
])
let cloudflareModelCursor = 0

function getCloudflareAIModels() {
  const configured = String(process.env.CLOUDFLARE_AI_MODELS || process.env.CF_AI_MODELS || '')
    .split(',').map(model => model.trim()).filter(model => model.startsWith('@cf/'))
  return [...new Set(configured.length ? configured : DEFAULT_CLOUDFLARE_AI_MODELS)]
}

async function tryCloudflareWorkersAI(messages, max_tokens) {
  const aiBinding = globalThis.__DZ_CF_AI
  const accountId = process.env.CF_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID
  const apiToken = process.env.CF_API_TOKEN || process.env.CLOUDFLARE_API_TOKEN
  // Prefer native env.AI: no separate API token is needed in the Worker.
  if (!aiBinding?.run && (!accountId || !apiToken)) return null
  const models = getCloudflareAIModels()
  if (!models.length) return null
  const start = cloudflareModelCursor++ % models.length
  const rotated = models.slice(start).concat(models.slice(0, start))
  for (const model of rotated) {
    try {
      let data
      if (aiBinding?.run) {
        const input = { messages, max_tokens: Math.min(max_tokens, 8192) }
        if (model === '@cf/zai-org/glm-4.7-flash') input.chat_template_kwargs = { enable_thinking: false }
        data = await aiBinding.run(model, input, { gateway: { id: process.env.CF_AI_GATEWAY_ID || 'dzagent-ai', skipCache: true, collectLog: false } })
      } else {
        const url = 'https://api.cloudflare.com/client/v4/accounts/' + encodeURIComponent(accountId) + '/ai/v1/chat/completions'
        const input = { model, messages, max_tokens: Math.min(max_tokens, 8192) }
        if (model === '@cf/zai-org/glm-4.7-flash') input.chat_template_kwargs = { enable_thinking: false }
        data = await postJSON(url, { Authorization: 'Bearer ' + apiToken }, input, 30000)
      }
      const content = data?.response || data?.choices?.[0]?.message?.content || null
      if (validateContent(content)) {
        logger.info('[ai-router] Cloudflare Workers AI (' + model + ')')
        return { content, model: 'cloudflare-workers-ai:' + model, truncated: isTruncated(content) }
      }
      logger.warn('[ai-router] Cloudflare Workers AI (' + model + ') returned empty content')
    } catch (e) {
      logger.warn('[ai-router] Cloudflare Workers AI (' + model + ') failed:', String(e?.message || e).slice(0, 120))
    }
  }
  return null
}
// ── Azure AI Foundry — OpenAI-compatible deployment rotation ───────────────
let azureFoundryModelCursor = 0

function getAzureFoundryModels() {
  return [...new Set(String(process.env.AZURE_AI_MODELS || process.env.AZURE_FOUNDRY_MODELS || '')
    .split(',').map(model => model.trim()).filter(Boolean))]
}

function getAzureFoundryEndpoint() {
  const raw = String(process.env.AZURE_AI_ENDPOINT || process.env.AZURE_AI_BASE_URL || '').trim()
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || url.username || url.password) return null
    const path = url.pathname.replace(/\/+$/, '')
    url.pathname = path.endsWith('/openai/v1') ? path : `${path}/openai/v1`
    url.search = ''
    url.hash = ''
    return url.toString().replace(/\/$/, '')
  } catch {
    return null
  }
}

async function tryAzureAIFoundry(messages, max_tokens) {
  const endpoint = getAzureFoundryEndpoint()
  const apiKey = process.env.AZURE_AI_API_KEY || process.env.AZURE_INFERENCE_CREDENTIAL
  const models = getAzureFoundryModels()
  // Foundry deployments are user-created aliases; never guess a deployment name.
  if (!endpoint || !apiKey || !models.length) return null

  const start = azureFoundryModelCursor++ % models.length
  const rotated = models.slice(start).concat(models.slice(0, start))
  for (const model of rotated) {
    try {
      const data = await postJSON(
        `${endpoint}/chat/completions`,
        { 'api-key': apiKey },
        { model, messages, max_tokens: Math.min(max_tokens, 8192) },
        30000,
      )
      const content = data.choices?.[0]?.message?.content || null
      if (validateContent(content)) {
        logger.info(`[ai-router] ✓ Azure AI Foundry (${model})`)
        return { content, model: `azure-ai-foundry:${model}`, truncated: isTruncated(content) }
      }
      logger.warn(`[ai-router] Azure AI Foundry (${model}) returned empty content`)
    } catch (e) {
      logger.warn(`[ai-router] Azure AI Foundry (${model}) failed:`, String(e?.message || e).slice(0, 120))
    }
  }
  return null
}

// ── Provider registry ─────────────────────────────────────────────────────────

const PROVIDER_FNS = {
  openai:              (messages, max_tokens) => tryReplitAI(messages, max_tokens),
  groq:                (messages, max_tokens) => tryGroq(messages, max_tokens),
  'groq-coder':        (messages, max_tokens) => tryGroqCoder(messages, max_tokens),
  'groq-reasoning':    (messages, max_tokens) => tryGroqReasoning(messages, max_tokens),
  gemini:              (messages, max_tokens) => tryGemini(messages, max_tokens),
  mistral:             (messages, max_tokens) => tryMistral(messages, max_tokens),
  nvidia:              (messages, max_tokens) => tryNvidia(messages, max_tokens),
  cohere:              (messages, max_tokens) => tryCohere(messages, max_tokens),
  openrouter:          (messages, max_tokens) => tryOpenRouter(messages, max_tokens),
  'openrouter-free':   (messages, max_tokens) => tryOpenRouterFree(messages, max_tokens),
  huggingface:         (messages, max_tokens) => tryHuggingFace(messages, max_tokens),
  deepseek:            (messages, max_tokens) => tryDeepSeek(messages, max_tokens),
  cerebras:            (messages, max_tokens) => tryCerebras(messages, max_tokens),
  sambanova:           (messages, max_tokens) => trySambanova(messages, max_tokens),
  'cloudflare-workers-ai': (messages, max_tokens) => tryCloudflareWorkersAI(messages, max_tokens),
  'azure-ai-foundry': (messages, max_tokens) => tryAzureAIFoundry(messages, max_tokens),
  'pollinations-chat': (messages, max_tokens) => tryPollinationsChat(messages, max_tokens),
  'pollinations-text': (messages, max_tokens) => tryKeylessText(messages, max_tokens),
  llm7:                (messages, max_tokens) => tryKeylessAI(messages, max_tokens),
  keyless:              (messages, max_tokens) => tryKeylessAI(messages, max_tokens),
  // ── Dahl Inference — smart fallback provider ──────────────────────────────
  // Default entry; the router overrides this at runtime with the correct
  // taskHint closure (see _providerFNS_runtime override below).
  dahl:                (messages, max_tokens) =>
                         tryDahl(messages, max_tokens, { taskHint: 'general' }),
}

// ── Capability-aware provider ordering ───────────────────────────────────────
//
// Each taskHint maps to an ordered list of preferred providers.
// The router tries them in this order, falling back through the chain.
//
// Design rationale (per provider capability):
//   openai       — strongest general reasoning; reliable; used as anchor
//   gemini       — best multilingual (Arabic/French/English); long context
//   mistral      — fast, efficient; good for translation + chitchat
//   nvidia       — technical/structured tasks; code generation
//   cohere       — RAG/retrieval optimization; document Q&A
//   openrouter   — broad access; final catch-all for advanced reasoning
//   huggingface  — Qwen2.5-72B; strong multilingual; free tier
//   deepseek     — strong coding/reasoning; when balance available
//   cerebras     — ultra-fast inference (~600 tok/s); best for realtime
//   sambanova    — fast open-source hosting; good multilingual fallback
//   dahl         — Dahl Inference; smart fallback after primary providers

const CAPABILITY_ORDER = {
  // Fast realtime queries — Cerebras أسرع مزوّد (~600 tok/s)
  realtime:     ['cerebras', 'groq', 'dahl', 'openai', 'mistral', 'gemini', 'nvidia', 'cohere', 'huggingface', 'sambanova', 'openrouter-free', 'openrouter', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
  // Multilingual, Darija, Arabic/French
  multilingual: ['cerebras', 'groq', 'gemini', 'dahl', 'huggingface', 'openai', 'mistral', 'cohere', 'sambanova', 'nvidia', 'openrouter-free', 'openrouter', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
  // Code, technical — groq-coder first (free)
  technical:    ['groq-coder', 'groq', 'cerebras', 'nvidia', 'dahl', 'gemini', 'openai', 'mistral', 'cohere', 'huggingface', 'openrouter-free', 'openrouter', 'sambanova', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
  // Retrieval, RAG, document-grounded Q&A
  retrieval:    ['cohere', 'cerebras', 'groq', 'dahl', 'openai', 'gemini', 'mistral', 'nvidia', 'huggingface', 'openrouter-free', 'openrouter', 'sambanova', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
  // Deep reasoning — groq-reasoning first (free deepseek-r1)
  reasoning:    ['groq-reasoning', 'groq', 'cerebras', 'dahl', 'openai', 'openrouter-free', 'openrouter', 'gemini', 'huggingface', 'nvidia', 'cohere', 'mistral', 'sambanova', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
  // Translation / chitchat
  translation:  ['cerebras', 'groq', 'dahl', 'mistral', 'gemini', 'huggingface', 'openai', 'cohere', 'sambanova', 'nvidia', 'openrouter-free', 'openrouter', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
  // Default — Cerebras أولاً (أسرع)، Groq ثانياً، Dahl ثالثاً كـ fallback ذكي
  general:      ['cerebras', 'groq', 'dahl', 'openai', 'gemini', 'mistral', 'huggingface', 'nvidia', 'cohere', 'sambanova', 'openrouter-free', 'openrouter', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
  // Code-specific
  code:         ['groq-coder', 'groq', 'cerebras', 'nvidia', 'dahl', 'gemini', 'openai', 'huggingface', 'openrouter-free', 'openrouter', 'cohere', 'mistral', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
  // Agent mode: Gemini أولاً (1M context window)
  agent:        ['gemini', 'cerebras', 'groq', 'dahl', 'openai', 'nvidia', 'mistral', 'cohere', 'huggingface', 'openrouter-free', 'openrouter', 'sambanova', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
  // Long context: Gemini 2.5-flash (1M) + Groq (128k) للمشاريع الكبيرة
  longcontext:  ['gemini', 'groq', 'cerebras', 'dahl', 'openai', 'nvidia', 'mistral', 'cohere', 'huggingface', 'openrouter-free', 'openrouter', 'sambanova', 'cloudflare-workers-ai', 'azure-ai-foundry', 'keyless'],
}

function resolveProviderOrder(taskHint) {
  return CAPABILITY_ORDER[taskHint] || CAPABILITY_ORDER.general
}

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * Race the top N providers simultaneously — resolves with the first good response.
 * Used for low-latency fallback when sequential ordering is too slow.
 */
async function _raceProviders(providers, messages, max_tokens, reqId, taskHint) {
  const available = providers.filter(({ name }) => !_isCircuitOpen(name))
  if (available.length === 0) return null

  const t0 = Date.now()
  const racePromises = available.map(({ name, fn }) =>
    fn(messages, max_tokens)
      .then(result => {
        if (result?.content && validateContent(result.content)) {
          _recordSuccess(name)
          recordProviderAttempt(reqId, name, { success: true, latencyMs: Date.now() - t0, model: result.model })
          recordSuccessfulModel(name, result.model)
          return { ...result, _provider: name }
        }
        throw new Error(`${name}: empty`)
      })
      .catch(e => {
        _recordFailure(name)
        return Promise.reject(e)
      })
  )

  try {
    const winner = await Promise.any(racePromises)
    logger.info(`[ai-router] ✓ race winner: ${winner._provider} (${Date.now() - t0}ms)`)
    return winner
  } catch {
    return null
  }
}

/**
 * @param {Array} messages - Chat messages array
 * @param {Object} opts
 * @param {number} opts.max_tokens
 * @param {string} opts.requestId
 * @param {string} opts.taskHint - 'realtime'|'multilingual'|'technical'|'retrieval'|'reasoning'|'translation'|'general'
 */
export async function callAIRouter(messages, { max_tokens = 2000, requestId, taskHint = 'general', cerebrasKey = null } = {}) {
  metrics.calls++
  const reqId = requestId || generateRequestId()
  const chainLog = []

  // Build ordered provider list based on task capability
  const providerOrder = resolveProviderOrder(taskHint)
  // Inject runtime cerebrasKey into Cerebras provider if provided
  const _runtimeCerebrasKey = cerebrasKey || null
  const _cerebrasRuntimeFn = _runtimeCerebrasKey
    ? (msgs, maxTok) => tryCerebras(msgs, maxTok, _runtimeCerebrasKey)
    : PROVIDER_FNS['cerebras']
  // Inject taskHint into Dahl provider at runtime (taskHint selects the best Dahl model)
  const _dahlRuntimeFn = (msgs, maxTok) => tryDahl(msgs, maxTok, { taskHint })
  const _providerFNS_runtime = { ...PROVIDER_FNS, cerebras: _cerebrasRuntimeFn, dahl: _dahlRuntimeFn }
  const providers = providerOrder
    .map(name => ({ name, fn: _providerFNS_runtime[name] }))
    .filter(p => p.fn)
    .map(({ name, fn }) => ({
      name,
      // One safety boundary covers both race mode and sequential fallbacks.
      fn: async (msgs, maxTok) => {
        const result = await fn(msgs, maxTok)
        if (!result?.content) return result
        const content = sanitizeOutput(result.content)
        return { ...result, content, truncated: isTruncated(content) }
      },
    }))

  const routingReason = `taskHint=${taskHint} → order=[${providerOrder.join(',')}]`
  logger.info(`[ai-router] routing: ${routingReason} (reqId=${reqId})`)

  // ── Fast-path: race the top 2 available providers simultaneously ─────────────
  // Only for realtime/multilingual — NOT general (saves API quota for standard queries)
  const _useRaceMode = taskHint === 'realtime' || taskHint === 'multilingual'
  if (_useRaceMode && providers.length >= 2) {
    const topProviders = providers.slice(0, Math.min(2, providers.length))
    const raceResult = await _raceProviders(topProviders, messages, max_tokens, reqId, taskHint)
    if (raceResult) {
      metrics.success++
      recordSuccessfulModel(raceResult._provider, raceResult.model)
      return {
        content: raceResult.content,
        model: raceResult.model,
        requestId: reqId,
        taskHint,
        routingReason,
        latencyMs: 0,
      }
    }
    // Race failed — fall through to sequential for remaining providers
    logger.warn(`[ai-router] race failed for top providers — sequential fallback for rest`)
  }

  // ── Sequential fallback for remaining / non-race providers ──────────────────
  // The first two providers were raced above. Start at index 2 so the third
  // provider is not skipped when both raced providers fail.
  const startIdx = (_useRaceMode && providers.length >= 2) ? 2 : 0
  for (const { name, fn } of providers.slice(startIdx)) {
    if (_isCircuitOpen(name)) {
      logger.info(`[ai-router] ⚡ ${name} circuit open — skipping`)
      continue
    }

    const t0 = Date.now()
    try {
      const result = await fn(messages, max_tokens)
      const latencyMs = Date.now() - t0

      if (result && result.content) {
        const isEmpty = !validateContent(result.content)
        recordProviderAttempt(reqId, name, {
          success: !isEmpty,
          latencyMs,
          model: result.model,
          truncated: result.truncated || false,
          empty: isEmpty,
        })
        chainLog.push({ provider: name, success: !isEmpty, latencyMs, taskHint })

        if (!isEmpty) {
          _recordSuccess(name)
          metrics.success++
          if (chainLog.length > 1) recordFallbackChain(reqId, chainLog)
          return {
            content: result.content,
            model: result.model,
            requestId: reqId,
            taskHint,
            routingReason,
            latencyMs,
          }
        }
        logger.warn(`[ai-router] ${name} returned empty content`)
        _recordFailure(name)
        continue
      }

      if (result === null) continue
      chainLog.push({ provider: name, success: false, latencyMs, error: 'empty' })
    } catch (e) {
      const latencyMs = Date.now() - t0
      _recordFailure(name)
      recordProviderAttempt(reqId, name, {
        success: false,
        latencyMs,
        error: e.message,
        empty: false,
      })
      chainLog.push({ provider: name, success: false, latencyMs, error: e.message })
      logger.warn(`[ai-router] ${name} threw:`, e.message)
    }
  }

  metrics.failed++
  logger.warn('[ai-router] All providers exhausted for request:', reqId)
  if (chainLog.length > 1) recordFallbackChain(reqId, chainLog)

  // ── Last Resort — رسالة احتياطية بدل null ────────────────────────────────
  // يضمن أن الوكيل يرد دائماً بدلاً من صمت محير للمستخدم
  const lastResortMsg = [
    '⚠️ **جميع مزودي الذكاء الاصطناعي مشغولون حالياً.**',
    '',
    'يرجى إعادة المحاولة بعد لحظات — النظام يحاول التعافي تلقائياً.',
    '',
    '_DZ Agent — نظام متعدد المزودين يستعيد خدمته قريباً._',
  ].join('\n')

  return {
    content:      lastResortMsg,
    model:        'last-resort',
    requestId:    reqId,
    taskHint,
    routingReason,
    isLastResort: true,
  }
}

// ── Single provider test ──────────────────────────────────────────────────────

export async function testSingleProvider(provider) {
  const testMessages = [{ role: 'user', content: 'Reply with exactly: OK' }]
  const t0 = Date.now()
  const fn = PROVIDER_FNS[provider]
  if (!fn) throw new Error(`Unknown provider: ${provider}`)

  const result = await fn(testMessages, 50)
  const latencyMs = Date.now() - t0

  if (!result || !result.content) throw new Error('Empty or null response')
  return { ok: true, model: result.model, latencyMs, content: result.content?.slice(0, 100) }
}

export function getProviderStatus() {
  const groqKeys = groqKeyCount()
  return [
    { name: 'cerebras',    available: !!process.env.CEREBRAS_API_KEY,   state: 'closed', note: 'ultra-fast ~600tok/s' },
    { name: 'openai',      available: !!(process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY), state: 'closed' },
    { name: 'groq',        available: groqKeys > 0,                      state: 'closed', keyCount: groqKeys },
    { name: 'dahl',        available: !!(process.env.DAHL_API_KEY && process.env.DAHL_ENABLED !== 'false'), state: 'closed', note: 'Dahl Cloud inference — smart fallback' },
    { name: 'gemini',      available: !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY), state: 'closed' },
    { name: 'mistral',     available: !!process.env.MISTRAL_API_KEY,     state: 'closed' },
    { name: 'nvidia',      available: !!process.env.NVIDIA_API_KEY,      state: 'closed' },
    { name: 'cohere',      available: !!process.env.COHERE_API_KEY,      state: 'closed' },
    { name: 'openrouter',       available: !!process.env.OPENROUTER_API_KEY, state: 'closed' },
    { name: 'openrouter-free', available: !!process.env.OPENROUTER_API_KEY, state: 'closed', note: 'rotating free models' },
    { name: 'cloudflare-workers-ai', available: !!(globalThis.__DZ_CF_AI?.run || ((process.env.CF_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID) && (process.env.CF_API_TOKEN || process.env.CLOUDFLARE_API_TOKEN))), state: 'closed', note: 'Workers AI model rotation' },
    { name: 'azure-ai-foundry', available: !!(getAzureFoundryEndpoint() && (process.env.AZURE_AI_API_KEY || process.env.AZURE_INFERENCE_CREDENTIAL) && getAzureFoundryModels().length), state: 'closed', note: 'Foundry deployment rotation' },
    ...KEYLESS_PROVIDER_STATUS.map(provider => ({ ...provider, state: 'closed' })),
  ]
}

const MODEL_ROTATION_CATALOG = Object.freeze({
  openai: ['gpt-4.1-mini'],
  groq: ['llama-3.3-70b-versatile', 'qwen-2.5-coder-32b', 'deepseek-r1-distill-llama-70b'],
  gemini: getGeminiModels(),
  mistral: ['mistral-small-latest'],
  nvidia: getNvidiaModels(),
  cohere: ['command-r-plus-08-2024'],
  huggingface: ['Qwen/Qwen2.5-72B-Instruct'],
  deepseek: ['deepseek-chat'],
  cerebras: ['gpt-oss-120b'],
  sambanova: ['Meta-Llama-3.3-70B-Instruct'],
  llm7: ['default'],
  keyless: ['llm7', 'pollinations-chat', 'pollinations-text', 'ai-horde'],
  'ai-horde': ['anonymous-community-workers'],
  'openrouter-free': [...DEFAULT_OPENROUTER_FREE_MODELS],
  'cloudflare-workers-ai': [...DEFAULT_CLOUDFLARE_AI_MODELS],
  'azure-ai-foundry': [],
  openrouter: [
    'google/gemma-4-31b-it:free',
    'google/gemma-4-26b-a4b-it:free',
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'meta-llama/llama-3.3-70b-instruct:free',
  ],
  dahl: ['task-aware-provider'],
  'pollinations-chat': ['open'],
  'pollinations-text': ['open'],
})

export function getModelRotationSnapshot() {
  return {
    providerOrderByTask: Object.fromEntries(
      Object.entries(CAPABILITY_ORDER).map(([task, providers]) => [task, [...providers]])
    ),
    modelsByProvider: { ...MODEL_ROTATION_CATALOG, gemini: getGeminiModels(), nvidia: getNvidiaModels(), 'cloudflare-workers-ai': getCloudflareAIModels(), 'azure-ai-foundry': getAzureFoundryModels() },
    lastSuccessful: {
      provider: metrics.lastSuccessfulProvider,
      model: metrics.lastSuccessfulModel,
      at: metrics.lastSuccessAt,
    },
  }
}

export function getRouterHealthSnapshot() {
  return {
    ...metrics,
    providers: getProviderStatus().filter(p => p.available).map(p => p.name),
    circuitState: circuitRegistry.snapshot(),
    capabilityRouting: Object.keys(CAPABILITY_ORDER),
    modelRotation: getModelRotationSnapshot(),
    ts: new Date().toISOString(),
  }
}

// Re-export diagnostics
export { getProviderScores, getRouterLogs, getRouterDiagnosticSummary, generateRequestId, resetProviderScore }
