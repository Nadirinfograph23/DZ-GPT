/**
 * Browser-only Arabic neural TTS using the public Piper Kareem model.
 *
 * Runtime: @realtimex/piper-tts-web (MIT), loaded lazily from esm.sh.
 * Model: ar_JO-kareem-medium from the public Piper voice repository.
 * Model inference runs on the user's device; no DZ Agent TTS server is required.
 * The first use downloads the model/runtime assets and caches model files in OPFS.
 */
const PIPER_MODULE_URL = 'https://esm.sh/@realtimex/piper-tts-web@1.1.1'
const KAREEM_VOICE_ID = 'ar_JO-kareem-medium'

type PiperSession = {
  predict(text: string): Promise<Blob>
}
type PiperModule = {
  TtsSession: {
    create(options: {
      voiceId: string
      fallbackStrategy?: 'cdn' | 'local' | 'auto'
      logger?: (message: string) => void
    }): Promise<PiperSession>
  }
}

let sessionPromise: Promise<PiperSession> | null = null

function prepareArabicSpeechText(text: string): string {
  return String(text || '')
    .replace(/[\u0640]/g, '') // remove tatweel only; preserve Arabic letters and diacritics
    .replace(/[\u200e\u200f\u202a-\u202e]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

async function getKareemSession(): Promise<PiperSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      if (typeof window === 'undefined' || !('indexedDB' in window) || !('caches' in window)) {
        // Piper's browser runtime requires a modern browser storage/runtime environment.
        throw new Error('Browser storage required for local Arabic speech')
      }
      const piper = await import(/* @vite-ignore */ PIPER_MODULE_URL) as unknown as PiperModule
      return piper.TtsSession.create({
        voiceId: KAREEM_VOICE_ID,
        fallbackStrategy: 'cdn',
      })
    })().catch((error) => {
      sessionPromise = null
      throw error
    })
  }
  return sessionPromise
}

/** Generate Arabic speech locally in the browser and return a WAV Blob. */
export async function synthesizeKareemArabic(text: string): Promise<Blob> {
  const prepared = prepareArabicSpeechText(text)
  if (!prepared) throw new Error('No Arabic text to synthesize')
  const session = await getKareemSession()
  const audio = await session.predict(prepared)
  if (!(audio instanceof Blob) || audio.size === 0) {
    throw new Error('Piper returned empty audio')
  }
  return audio
}
