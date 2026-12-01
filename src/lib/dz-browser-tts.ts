/**
 * Arabic speech synthesis using Nutq's public, no-key TTS endpoint.
 * The selected voice is ar-DZ-IsmaelNeural (Algerian male neural voice).
 * The API returns MP3 audio; long answers are split at safe boundaries,
 * decoded locally and joined into one AudioBuffer.
 */
function prepareArabicSpeechText(text: string): string {
  return String(text || '')
    .replace(/[\u0640]/g, '')
    .replace(/[\u200e\u200f\u202a-\u202e]/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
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
    const punctuation = ['؟', '!', '.', '۔', '؛', '،', '\\n']
    while (remaining.length > maxLength) {
      const window = remaining.slice(0, maxLength)
      let cut = -1
      for (const mark of punctuation) {
        const position = window.lastIndexOf(mark)
        if (position >= 0) cut = Math.max(cut, position + 1)
      }
      if (cut < Math.floor(maxLength * 0.55)) {
        const space = window.lastIndexOf(' ')
        cut = space >= Math.floor(maxLength * 0.55) ? space : maxLength
      }
      const part = remaining.slice(0, cut).trim()
      if (!part) throw new Error('Could not split Arabic speech text safely')
      chunks.push(part)
      remaining = remaining.slice(cut).trimStart()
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
