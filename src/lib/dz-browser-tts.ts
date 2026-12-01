/**
 * Browser-local Arabic neural TTS using Nabra-7M-Distill (ONNX).
 * No server, API key, hosted inference endpoint, or project-side model hosting.
 * The browser downloads the FP16 model once, caches it, and runs WebGPU/WASM.
 */
const NABRA_MODULE_URL = 'https://cdn.jsdelivr.net/npm/nabra-tts@0/+esm'

type NabraSession = {
  generate(text: string, options?: { speed?: number }): Promise<{ audio: Float32Array; sampleRate: number }>
  toWav(audio: Float32Array): Blob
}
type NabraModule = {
  NabraTTS: {
    load(options?: {
      dtype?: 'fp32' | 'fp16'
      device?: 'auto' | 'webgpu' | 'wasm'
      cache?: boolean
      worker?: boolean
    }): Promise<NabraSession>
  }
}

let sessionPromise: Promise<NabraSession> | null = null

function prepareArabicSpeechText(text: string): string {
  return String(text || '')
    .replace(/[\u0640]/g, '')
    .replace(/[\u200e\u200f\u202a-\u202e]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

async function getNabraSession(): Promise<NabraSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      if (typeof window === 'undefined' || !('caches' in window)) {
        throw new Error('Browser Cache Storage is required for local Nabra speech')
      }
      const module = await import(/* @vite-ignore */ NABRA_MODULE_URL) as unknown as NabraModule
      return module.NabraTTS.load({
        dtype: 'fp16',
        device: 'auto',
        cache: true,
        worker: true,
      })
    })().catch((error) => {
      sessionPromise = null
      throw error
    })
  }
  return sessionPromise
}

export async function synthesizeNabraArabic(text: string): Promise<Blob> {
  const prepared = prepareArabicSpeechText(text)
  if (!prepared) throw new Error('No Arabic text to synthesize')
  const session = await getNabraSession()
  const { audio } = await session.generate(prepared, { speed: 1 })
  const blob = session.toWav(audio)
  if (!(blob instanceof Blob) || blob.size === 0) throw new Error('Nabra returned empty audio')
  return blob
}
