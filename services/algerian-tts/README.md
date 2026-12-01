# DZ Agent Algerian Darija TTS

Self-hosted FastAPI service for `algerian-nlp/EL-HARRACHI-Lite`, fixed male persona `rawi`, 24 kHz mono WAV.

## Run locally

```bash
docker build -t dz-algerian-tts .
docker run --rm -p 8000:8000 -e TTS_API_TOKEN='choose-a-long-random-token' dz-algerian-tts
```

First startup downloads the public checkpoint (~327 MB) and `voices/rawi.pt`. Wait until `GET /health` reports `loaded: true`. Then:

```bash
curl -X POST http://localhost:8000/tts -H 'Authorization: Bearer choose-a-long-random-token' -H 'Content-Type: application/json' -d '{"text":"واش راك؟ لاباس عليك؟","speaker":"rawi"}' --output sample.wav
```

Configure Cloudflare Worker vars/secrets `ALGERIAN_TTS_URL` (service origin) and `ALGERIAN_TTS_TOKEN`; set `TTS_API_TOKEN` on this service to the same token. The Vercel API route also prefers this service when configured and falls back to Microsoft Edge TTS.

## Limitations
- Hugging Face currently lists no Inference Provider deployment for this model. This repository adds the service source, not a hosted public endpoint.
- Free hosts can sleep, queue, impose CPU/RAM limits, or change tiers; always-on free inference is not guaranteed.
- The upstream model card reports no formal MOS or ASR intelligibility benchmark. Test Darija, French code-switching, dates/numbers, and longer answers with native listeners.
- Published weights/card are Apache-2.0; the model card says this does not relicense the third-party training audio datasets.
