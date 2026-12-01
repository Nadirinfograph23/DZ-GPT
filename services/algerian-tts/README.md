# DZ Agent Algerian Darija TTS

Self-hosted FastAPI service for `algerian-nlp/EL-HARRACHI-Lite`, fixed male persona `rawi`, 24 kHz mono WAV.

## Deploy as a free Hugging Face Docker Space

1. Create a Hugging Face Space and select **Docker** as the SDK.
2. Upload the contents of this directory to the Space repository root: `Dockerfile`, `requirements.txt`, `app.py`, and this README.
3. Wait for the Docker build and first model download (the checkpoint is about 327 MB).
4. Open `https://YOUR-SPACE.hf.space/health`. Continue only when it reports `"loaded": true`.
5. Optional but recommended: create a Space secret named `TTS_API_TOKEN` containing a long random token.
6. In Cloudflare Worker `dzagent` production settings, configure:
   - `ALGERIAN_TTS_URL` = `https://YOUR-SPACE.hf.space`
   - `ALGERIAN_TTS_TOKEN` = the same token, if configured on the Space.
7. Redeploy the Worker after changing its variables/secrets.

## Smoke test

```bash
curl -X POST https://YOUR-SPACE.hf.space/tts \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -H 'Accept: audio/wav' \
  -d '{"text":"واش راك؟ لاباس عليك؟","speaker":"rawi"}' \
  --output sample.wav
```

If no token was configured on the Space, omit the Authorization header. Verify HTTP 200, `Content-Type: audio/wav`, and that `sample.wav` plays. After Worker configuration, the DZ Agent endpoint `/api/tts/edge` should return `X-DZ-TTS-Provider: EL-HARRACHI-Lite/rawi` on successful synthesis.

## Local Docker run

```bash
docker build -t dz-algerian-tts .
docker run --rm -p 8000:8000 -e TTS_API_TOKEN='choose-a-long-random-token' dz-algerian-tts
```

Wait for `GET http://localhost:8000/health` to report `loaded: true`.

## Free-tier and model caveats

Hugging Face Spaces free CPU hosting can sleep when idle and may have cold starts, queueing, or resource limits. This is not an always-on or latency-guaranteed service. The first model download and startup take longer than later requests.

The model card describes `rawi` as a deep, measured male narrator at a recommended speed of 0.88x. It also says formal MOS listening tests and ASR intelligibility benchmarks have not been measured. Test Algerian Darija, French code-switching, numbers, and longer answers with native listeners before presenting it as production-quality.

The published model weights/card are Apache-2.0. The model card notes that this license does not relicense the third-party training audio datasets.