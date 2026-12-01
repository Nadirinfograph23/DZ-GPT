---
name: arabic-male-tts
description: Integrate and validate a free Arabic male neural text-to-speech API without an API key, with an Algerian male voice.
license: Project documentation
source: https://nutq.online/api-docs/
---

# Arabic male TTS — DZ Agent

## Current integration

Use Nutq's public Arabic TTS endpoint:

- Endpoint: `POST https://nutq.online/api/generate`
- No API key or account required according to the published API documentation.
- The provider documents browser CORS support and returns MP3 audio.
- Selected voice: `ar-DZ-IsmaelNeural` (Algerian male neural voice).
- Request fields: `text`, `voice`, `speed`, `pitch`.
- Provider limit: 3,000 characters per request.
- Public API documentation: https://nutq.online/api-docs/
- Algerian voice listing: https://nutq.online/moroccan-voice/

## Runtime rules

1. Keep the existing speaker-button user-gesture unlock, stop/restart handling, loading state, and fallback to device speech synthesis.
2. Split long answers at punctuation or word boundaries into chunks no longer than 2,800 characters. Never silently truncate the answer.
3. Send chunks sequentially, validate HTTP status, content type, and non-empty response, then decode MP3 with the existing AudioContext.
4. Join decoded chunks in one AudioBuffer with short pauses between them.
5. Preserve punctuation and paragraphs. Do not alter the text shown in the chat.
6. Keep non-Arabic TTS routing unchanged.
7. Do not add an API key, paid subscription, Cloudflare Worker route, or new server-side secrets.
8. If the public provider fails or rate-limits, fall back to the existing device Arabic voice and reset the speaker loading state.

## Privacy and reliability

- Arabic answer text is sent to Nutq's third-party service when the user presses the speaker button. Do not describe this as local/offline synthesis.
- The API is a public best-effort service. Its uptime, rate limits, and long-term availability are not guaranteed by DZ Agent.
- Do not send text to this API automatically; only synthesize after an explicit speaker-button action.
- Do not claim the voice is perfect or verified until a native Arabic speaker has listened to real DZ Agent responses on Android Chrome.

## Regression requirements

- Confirm the Algerian male voice ID remains `ar-DZ-IsmaelNeural`.
- Confirm the API request contains the exact text chunks and no API key.
- Test short Arabic, punctuation, paragraph pauses, mixed Arabic/Latin terms, numbers, and answers longer than 3,000 characters.
- Test API errors, timeout, offline mode, stop/restart, and Android Chrome playback.
- Preserve all pre-existing static/programmed answers, AI providers, source icons, DZTube, and other agents.
