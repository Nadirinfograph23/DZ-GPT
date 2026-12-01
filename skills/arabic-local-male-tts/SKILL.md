---
name: arabic-local-male-tts
description: Select, integrate, test, and troubleshoot male Arabic neural text-to-speech that runs locally in the browser without API keys, inference servers, or Cloudflare hosting.
license: Apache-2.0 (skill documentation; model/runtime retain their own licenses)
source: https://huggingface.co/oddadmix/tiny-voca-arabic-v2.1
---

# Arabic Local Male TTS — DZ Agent

## Goal and hard constraints

Provide a natural-sounding male Arabic voice for the DZ Agent answer speaker button. Synthesis must happen on the user's device in the browser. Do not call an inference API, add a hosted TTS endpoint, require a token, or run inference in the Cloudflare Worker. Keep the existing Cloudflare Worker and GitHub/Vercel deployment split unchanged.

## Primary model candidate

Use oddadmix/tiny-voca-arabic-v2.1:
- Apache-2.0 model; 4.53M parameters, about 21 MB ONNX, 24 kHz mono.
- Eight synthetic Modern Standard Arabic voices. Voice index 1 (am6) is the male assistant voice; 5 (sm3) is male story style; 3 (nm2) is male news style; 7 (pm2) is male promo style.
- Includes the waveform generator; no separate vocoder or hosted inference.
- Model card reports about 200x real-time on four CPU threads.
- It is MSA, not Algerian dialect. All voices are synthetic; do not describe them as real human recordings.
- Apache-2.0 applies to this model release. Preserve upstream attribution and license notices.

Model card: https://huggingface.co/oddadmix/tiny-voca-arabic-v2.1

## Critical implementation caveat

The model is ONNX, but it is not a drop-in replacement for Nabra:
- Its ONNX inputs are tokens, stress, voice, speed, pitch_shift, and pitch_range.
- The upstream Arabic frontend uses CATT diacritization, Arabic phoneme conversion, and number expansion.
- The upstream n4ze3m/tiny-voca JavaScript port is for English and must NOT be reused as if it handled Arabic.
- Before shipping, inspect and port the exact Arabic frontend from the model's code/ directory (or use a proven browser-compatible port), verify token IDs against the model config, and add golden parity tests against upstream Python output.
- Do not approximate phoneme IDs with a hand-written character map. That would produce plausible-looking but incorrect audio.
- Confirm ONNX Runtime Web support for the model's operators in both WebGPU and WASM on Android Chrome. WASM must remain a fallback.

## Speech shaping

Prepare text without deleting punctuation:
1. Remove Markdown code blocks, raw URLs, citation markup, and decorative UI symbols.
2. Preserve Arabic punctuation and sentence boundaries.
3. Expand common numbers/dates only through the upstream Arabic frontend; do not improvise pronunciation rules.
4. Split at sentence/paragraph boundaries, respecting the model's phoneme/token limit.
5. Generate sequentially and join audio with controlled pauses: comma ~120 ms, semicolon/colon ~180 ms, sentence end ~280 ms, paragraph ~450 ms. Use silence, not inserted spoken filler, to create breathing room.
6. Normalize chunk loudness consistently and avoid clipping. Keep pitch/speed near the model defaults; do not pitch-shift merely to force a deeper voice.
7. Start playback after the first completed chunk when practical, while generating later chunks in sequence.

## Browser runtime and caching

- Use ONNX Runtime Web locally in the browser (WebGPU preferred, WASM fallback).
- Download model/runtime assets directly from their public model/package repositories and cache with Cache Storage/IndexedDB. No inference text or audio is sent to DZ Agent servers.
- Lazy-load only after the user presses the speaker button. Show a real loading state and recover from interrupted downloads.
- Revoke object URLs and release audio buffers/sessions when playback ends or is stopped.
- Handle iOS/Android autoplay restrictions by starting playback from the user's click gesture.
- If model load or synthesis fails, fall back to a locally installed Arabic voice via speechSynthesis; never silently switch to a paid/API service.
- Keep a user-visible error/fallback state; do not leave the speaker button spinning.

## Tests required before merge

- Unit tests for Arabic cleanup, punctuation preservation, sentence splitting, silence insertion, and cancellation.
- Golden frontend tests comparing Arabic tokens/stress/number expansion with upstream Python fixtures.
- ONNX smoke test for male voice index 1 and sample rate 24 kHz.
- Browser tests for WebGPU and WASM fallback, Cache Storage, repeated playback, stop/restart, long answers, no Arabic speechSynthesis race, and mobile autoplay.
- Confirm no request to /api/tts/*, no TTS secrets/bindings, and no new Cloudflare hosting requirement.
- Preserve the pre-existing static/programmed answers, answer rendering, source icons, DZTube, and all other agents.

## Research notes / rejected shortcuts

- Nabra-7M-Distill is browser-ready and small, but its published package has one female MSA voice; it cannot satisfy the male-voice requirement.
- Piper ar_JO-kareem is male but the surfaced model package has no clearly stated upstream license and is not the selected production candidate.
- XTTS/Fasih male Arabic checkpoints can sound richer but are much larger (about 1.87 GB for the fine-tuned XTTS checkpoint) and carry non-commercial model terms in the cited release; they are not suitable for this no-host, lightweight browser path.
- Tiny-voca is the best current fit for the constraints, but a male voice model alone does not guarantee human-level breathiness or prosody. Validate its published male samples and native-speaker listening before claiming studio-natural quality.


## Current implementation candidate — Piper Miro V2 (2026-12-01)

The DZ Agent implementation now uses the browser-local Piper route as the practical male-voice candidate:
- Model: `csukuangfj/vits-piper-ar_JO-SA_miro_V2-high-int8`, pinned revision `15a171fca97c8adc743963c6fa993bcffcd6d563`; 18.6 MB int8 ONNX, Arabic espeak phonemes, 22.05 kHz, one speaker.
- Male voice, Saudi/Modern Standard Arabic leaning; not Algerian Darija. The model directory classifies it as high quality, but native-speaker listening remains required before claiming it sounds natural enough.
- License: CC BY-NC-SA 4.0, non-commercial only. Attribution and share-alike conditions must be retained. Do not ship this model in a commercial or monetized product without separate permission.
- Browser stack: `onnxruntime-web` WASM + `@diffusionstudio/piper-wasm` espeak-ng phonemizer. All inference stays on the user's device; the model and runtime assets are downloaded and cached locally.
- This replaces Nabra only after model loading and synthesis succeed. Existing device speech fallback remains for recovery; it is not guaranteed male on every device.
