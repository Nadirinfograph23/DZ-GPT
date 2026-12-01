/**
 * Browser-local Arabic male neural TTS using Piper VITS + Miro V2 (int8).
 *
 * Inference runs on the user's device with ONNX Runtime Web/WASM. The Arabic
 * text is never sent to a TTS API. Only public model/runtime assets are fetched.
 *
 * Model: csukuangfj/vits-piper-ar_JO-SA_miro_V2-high-int8
 * Model licence: CC BY-NC-SA 4.0 (non-commercial use only).
 */
const MODEL_BASE = 'https://huggingface.co/csukuangfj/vits-piper-ar_JO-SA_miro_V2-high-int8/resolve/15a171fca97c8adc743963c6fa993bcffcd6d563'
const MODEL_URL = `${MODEL_BASE}/ar_JO-SA_miro_V2-high.onnx`
const CONFIG_URL = `${MODEL_URL}.json`
const ORT_MODULE_URL = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/+esm'
const ORT_WASM_BASE = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/'
const PHONEMIZER_SCRIPT_URL = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.js'
const PHONEMIZER_ASSET_BASE = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize'
const MODEL_CACHE = 'dz-agent-arabic-piper-miro-v1'

type PiperConfig = {
  audio: { sample_rate: number }
  inference: { noise_scale: number; length_scale: number; noise_w: number }
  espeak: { voice: string }
  phoneme_id_map: Record<string, number[]>
  speaker_id_map?: Record<string, number>
}

type OrtTensor = new (type: string, data: BigInt64Array | Float32Array, dims: number[]) => unknown
type OrtSession = {
  run(feeds: Record<string, unknown>): Promise<Record<string, { data: Float32Array }>>
  release?: () => Promise<void>
}
type OrtModule = {
  env: { wasm: { wasmPaths: string; numThreads: number } }
  Tensor: OrtTensor
  InferenceSession: {
    create(model: ArrayBuffer, options: { executionProviders: string[]; graphOptimizationLevel: string }): Promise<OrtSession>
  }
}
type PhonemizerOutput = { phonemes_ids?: number[] }
type PiperPhonemizer = {
  callMain(args: string[]): number
}
type PiperPhonemizerFactory = (options: {
  print: (line: string) => void
  printErr: (line: string) => void
  stdin: () => number | null
  locateFile: (file: string) => string
}) => Promise<PiperPhonemizer>

declare global {
  interface Window {
    createPiperPhonemize?: PiperPhonemizerFactory
  }
}

type PiperRuntime = { ort: OrtModule; session: OrtSession; config: PiperConfig }
let runtimePromise: Promise<PiperRuntime> | null = null
let phonemizerPromise: Promise<PiperPhonemizerFactory> | null = null
let scriptPromise: Promise<void> | null = null

function prepareArabicSpeechText(text: string): string {
  return String(text || '')
    .replace(/[\u0640]/g, '')
    .replace(/[\u200e\u200f\u202a-\u202e]/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function loadPhonemizerScript(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Piper Arabic TTS requires a browser'))
  }
  if (window.createPiperPhonemize) return Promise.resolve()
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-dz-piper-phonemizer]')
      const script = existing || document.createElement('script')
      const fail = () => {
        scriptPromise = null
        script.remove()
        reject(new Error('Could not load the local Arabic phonemizer'))
      }
      script.addEventListener('load', () => {
        if (window.createPiperPhonemize) resolve()
        else fail()
      }, { once: true })
      script.addEventListener('error', fail, { once: true })
      if (!existing) {
        script.src = PHONEMIZER_SCRIPT_URL
        script.async = true
        script.dataset.dzPiperPhonemizer = 'true'
        document.head.appendChild(script)
      }
    })
  }
  return scriptPromise
}

async function getPhonemizerFactory(): Promise<PiperPhonemizerFactory> {
  if (!phonemizerPromise) {
    phonemizerPromise = (async () => {
      await loadPhonemizerScript()
      const factory = window.createPiperPhonemize
      if (!factory) throw new Error('Piper phonemizer did not initialize')
      return factory
    })().catch((error) => {
      phonemizerPromise = null
      throw error
    })
  }
  return phonemizerPromise
}

async function fetchCachedArrayBuffer(url: string): Promise<ArrayBuffer> {
  const cache = 'caches' in window ? await caches.open(MODEL_CACHE) : null
  if (cache) {
    const cached = await cache.match(url)
    if (cached) return cached.arrayBuffer()
  }
  const response = await fetch(url, { mode: 'cors', credentials: 'omit' })
  if (!response.ok) throw new Error(`TTS asset download failed (${response.status})`)
  if (cache) {
    try { await cache.put(url, response.clone()) } catch { /* Browser quota/private mode: continue without persistent cache. */ }
  }
  return response.arrayBuffer()
}

async function getPiperRuntime(): Promise<PiperRuntime> {
  if (!runtimePromise) {
    runtimePromise = (async () => {
      const ortModule = await import(/* @vite-ignore */ ORT_MODULE_URL) as unknown as OrtModule
      ortModule.env.wasm.wasmPaths = ORT_WASM_BASE
      // Cross-origin isolation is not enabled on every deployment/browser.
      // A single WASM thread is the safe mobile-web default.
      ortModule.env.wasm.numThreads = 1
      const [model, configBuffer] = await Promise.all([
        fetchCachedArrayBuffer(MODEL_URL),
        fetchCachedArrayBuffer(CONFIG_URL),
      ])
      const config = JSON.parse(new TextDecoder().decode(configBuffer)) as PiperConfig
      if (config.espeak?.voice !== 'ar' || !config.phoneme_id_map?.['$']) {
        throw new Error('The downloaded Piper model configuration is not the expected Arabic voice')
      }
      const session = await ortModule.InferenceSession.create(model, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      })
      return { ort: ortModule, session, config }
    })().catch((error) => {
      runtimePromise = null
      throw error
    })
  }
  return runtimePromise
}

function splitArabicSpeechSegments(text: string): Array<{ text: string; pauseMs: number }> {
  const paragraphs = text.split(/\n{2,}/)
  const segments: Array<{ text: string; pauseMs: number }> = []
  for (const paragraph of paragraphs) {
    const sentences = paragraph
      .replace(/\n+/g, ' ')
      .match(/[^،؛:,.!?؟]+[،؛:,.!?؟]?/gu)
      ?.map((part) => part.trim())
      .filter(Boolean) || []
    sentences.forEach((sentence, index) => {
      const ending = sentence.slice(-1)
      const isLast = index === sentences.length - 1
      const pauseMs = isLast ? 440
        : ending === '،' || ending === ',' ? 130
        : ending === '؛' || ending === ';' || ending === ':' ? 190
        : 280
      segments.push({ text: sentence, pauseMs })
    })
  }
  return segments
}

async function phonemizeArabicSegments(texts: string[], config: PiperConfig): Promise<number[][]> {
  const factory = await getPhonemizerFactory()
  const output: PhonemizerOutput[] = []
  // Emscripten's stdin is consumed by main(). Feed every sentence in one
  // invocation because callMain terminates the CLI runtime afterwards.
  const input = new TextEncoder().encode(texts.map((text) => JSON.stringify({ text })).join('\n') + '\n')
  let inputOffset = 0
  const module = await factory({
    print: (line) => {
      try {
        const parsed = JSON.parse(line) as PhonemizerOutput
        if (Array.isArray(parsed.phonemes_ids)) output.push(parsed)
      } catch { /* Ignore non-JSON progress lines. */ }
    },
    printErr: (line) => console.warn('[DZ Piper phonemizer]', line),
    stdin: () => inputOffset < input.length ? input[inputOffset++] : null,
    locateFile: (file) => {
      if (file.endsWith('.wasm')) return `${PHONEMIZER_ASSET_BASE}.wasm`
      if (file.endsWith('.data')) return `${PHONEMIZER_ASSET_BASE}.data`
      return file
    },
  })
  const exitCode = module.callMain(['-l', config.espeak.voice, '--espeak_data', '/espeak-ng-data', '--json_input'])
  if (exitCode !== 0) throw new Error(`Arabic phonemizer failed (exit ${exitCode})`)
  if (output.length !== texts.length) {
    throw new Error(`Arabic phonemizer returned ${output.length} of ${texts.length} sentence results`)
  }
  return output.map((item) => {
    const ids = item.phonemes_ids
    if (!ids?.length) throw new Error('Arabic phonemizer returned no speech tokens')
    return ids
  })
}
async function inferPiperSegment(runtime: PiperRuntime, ids: number[]): Promise<Float32Array> {
  const { ort, session, config } = runtime
  const input = new ort.Tensor('int64', BigInt64Array.from(ids.map((id) => BigInt(id))), [1, ids.length])
  const inputLengths = new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1])
  const scales = new ort.Tensor('float32', Float32Array.from([
    config.inference.noise_scale,
    config.inference.length_scale,
    config.inference.noise_w,
  ]), [3])
  const result = await session.run({ input, input_lengths: inputLengths, scales })
  const audio = result.output?.data
  if (!(audio instanceof Float32Array) || !audio.length) throw new Error('Piper model returned empty audio')
  return audio
}

function pcmToWav(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(buffer)
  const writeText = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i))
  }
  writeText(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  writeText(8, 'WAVE')
  writeText(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeText(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(44 + i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
  }
  return new Blob([buffer], { type: 'audio/wav' })
}

export async function synthesizePiperArabic(text: string): Promise<Blob> {
  const prepared = prepareArabicSpeechText(text)
  if (!prepared) throw new Error('No Arabic text to synthesize')
  const runtime = await getPiperRuntime()
  const segments = splitArabicSpeechSegments(prepared)
  const eosId = runtime.config.phoneme_id_map['$']?.[0] ?? 2
  const chunks: Float32Array[] = []
  let totalSamples = 0

  const phonemeGroups = await phonemizeArabicSegments(segments.map((segment) => segment.text), runtime.config)
  for (const [segmentIndex, segment] of segments.entries()) {
    const phonemeIds = phonemeGroups[segmentIndex]
    const sentences: number[][] = []
    let current: number[] = []
    for (const id of phonemeIds) {
      current.push(id)
      if (id === eosId) {
        if (current.length) sentences.push(current)
        current = []
      }
    }
    if (current.length) sentences.push(current)
    for (const sentence of sentences) {
      const pcm = await inferPiperSegment(runtime, sentence)
      chunks.push(pcm)
      totalSamples += pcm.length
    }
    const silence = new Float32Array(Math.round(runtime.config.audio.sample_rate * segment.pauseMs / 1000))
    chunks.push(silence)
    totalSamples += silence.length
  }

  if (!totalSamples) throw new Error('Piper produced no audio')
  const combined = new Float32Array(totalSamples)
  let offset = 0
  for (const chunk of chunks) {
    combined.set(chunk, offset)
    offset += chunk.length
  }
  const wav = pcmToWav(combined, runtime.config.audio.sample_rate)
  if (!wav.size) throw new Error('Piper returned empty audio')
  return wav
}


/**
 * Arabic neural TTS through Nutq's public no-key API.
 * The selected voice is the male Algerian Ismael Neural voice.
 * Audio is decoded and joined locally so long answers can be split at
 * sentence boundaries without losing words or truncating the answer.
 */
export async function synthesizeNutqArabic(text: string, context: AudioContext): Promise<AudioBuffer> {
  const normalized = prepareArabicSpeechText(text)
  if (!normalized) throw new Error('No Arabic text to synthesize')

  const splitAtSafeBoundary = (value: string, maxLength: number): string[] => {
    const chunks: string[] = []
    let remaining = value
    while (remaining.length > maxLength) {
      const window = remaining.slice(0, maxLength)
      const boundaries = ['؟', '!', '.', '۔', '؛', '،', '\\n', ' ']
      let cut = -1
      for (const boundary of boundaries) cut = Math.max(cut, window.lastIndexOf(boundary))
      if (cut < Math.floor(maxLength * 0.55)) cut = maxLength
      const part = remaining.slice(0, cut + (cut < maxLength && window[cut] !== ' ' ? 1 : 0)).trim()
      if (!part) throw new Error('Could not split Arabic speech text safely')
      chunks.push(part)
      remaining = remaining.slice(part.length).trim()
    }
    if (remaining) chunks.push(remaining)
    return chunks
  }

  const chunks = splitAtSafeBoundary(normalized, 2800)
  const decoded: AudioBuffer[] = []
  for (const chunk of chunks) {
    const response = await fetch('https://nutq.online/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: chunk,
        voice: 'ar-DZ-IsmaelNeural',
        speed: -2,
        pitch: 0,
      }),
      signal: AbortSignal.timeout(45000),
    })
    if (!response.ok) throw new Error(`Nutq Arabic TTS failed (HTTP ${response.status})`)
    const type = response.headers.get('content-type') || ''
    if (!type.includes('audio/mpeg') && !type.includes('audio/mp3') && !type.includes('application/octet-stream')) {
      throw new Error('Nutq Arabic TTS returned an unexpected audio format')
    }
    const bytes = await response.arrayBuffer()
    if (!bytes.byteLength) throw new Error('Nutq Arabic TTS returned empty audio')
    decoded.push(await context.decodeAudioData(bytes))
  }

  const channels = Math.max(...decoded.map((audio) => audio.numberOfChannels))
  const sampleRate = decoded[0].sampleRate
  const pauseSamples = Math.round(sampleRate * 0.22)
  const totalLength = decoded.reduce((sum, audio) => sum + Math.ceil(audio.duration * sampleRate), 0) +
    Math.max(0, decoded.length - 1) * pauseSamples
  const combined = context.createBuffer(channels, totalLength, sampleRate)
  let offset = 0
  for (let index = 0; index < decoded.length; index++) {
    const audio = decoded[index]
    const frameCount = Math.ceil(audio.duration * sampleRate)
    for (let channel = 0; channel < channels; channel++) {
      const sourceChannel = Math.min(channel, audio.numberOfChannels - 1)
      const data = audio.getChannelData(sourceChannel)
      combined.copyToChannel(data, channel, offset)
    }
    offset += frameCount + (index < decoded.length - 1 ? pauseSamples : 0)
  }
  return combined
}
