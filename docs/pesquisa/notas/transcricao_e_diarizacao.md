# Speech-to-text, language identification and speaker diarization/identification for a personal meeting-transcription tool (pt-BR / pt-PT / EN) — state as of 12 Nov 2026

Reading notes for the report writer:
- All prices were read on 2026-11-12 from the linked pages unless stated otherwise. Pages were read through an automated fetch-and-summarize tool; where the tool had to infer a table mapping or where the figure came only from a search-result snippet, the bullet says so.
- "Vendor claim" = number published by the company selling the product; not independently verified.
- The landscape moved a lot during 2026: several model names in the original brief are already superseded (OpenAI gpt-4o-transcribe family is deprecated; ElevenLabs is on Scribe v3; AssemblyAI is on Universal-3.5 Pro; Soniox on v6; Mistral on Voxtral 3; pyannoteAI on Precision-3; NVIDIA released Nemotron-3-Diarization).

---

## 1. Cloud STT APIs: price per audio hour, Portuguese support, language detection, code-switching, diarization, streaming, free tiers

### Takeaway
Batch cloud transcription is now a commodity at roughly US$0.10–0.36 per audio hour (Groq Whisper-turbo is the floor at $0.04/h but has no diarization); streaming costs 1.2x–4x more and often charges diarization as an add-on. For Portuguese specifically there is no independent 2026 leaderboard — only English-centric independent rankings (Artificial Analysis) and vendor claims — so the only providers with documented, explicit pt-BR vs pt-PT handling are Deepgram (separate `pt-BR`/`pt-PT` codes), Google Chirp 3 (both locales, but diarization only for pt-BR) and AssemblyAI Universal-3.5 Pro (both dialects under the base code).

### Cited Findings

**Price / feature table (list prices, pay-as-you-go, read 2026-11-12)**

| Provider / model | Batch $/h | Streaming $/h | Diarization | Notes |
|---|---|---|---|---|
| Deepgram Nova-3 monolingual | $0.26 ($0.0043/min) | $0.46 ($0.0077/min) | included in batch; +$0.12/h ($0.0020/min) in streaming | Flux multilingual streaming $0.47/h; Nova-3 multilingual $0.31 batch / $0.55 streaming; $200 free credit, no expiry |
| AssemblyAI Universal-3.5 Pro | $0.21 | Universal-3.6 Pro Realtime $0.45; Universal-Streaming Multilingual $0.15 | +$0.02/h batch; +$0.12/h streaming | Universal-2 batch $0.15/h; "Speaker Identification" add-on +$0.02/h; $50 free credit; streaming billed on socket-open time |
| OpenAI gpt-transcribe | $0.27 ($0.0045/min) | gpt-live-transcribe $1.02 ($0.017/min) | not documented for gpt-transcribe | gpt-4o-transcribe / -diarize / whisper-1 $0.36/h, gpt-4o-mini-transcribe $0.18/h — all deprecated, shutdown 26 Feb 2027 |
| ElevenLabs Scribe v2 | $0.20 | Scribe v2 Realtime $0.22 | included | Scribe v3 / v3 Live released 10 Nov 2026; price not on pricing page yet |
| Speechmatics | Melia 1 $0.24; Standard $0.45; Enhanced $0.75 | Melia 1 $0.40; Standard $0.45; Enhanced $0.80 | included (not in Melia 1 realtime) | $100 free credit; translation add-on $0.65/h |
| Gladia | Solaria-3 €0.16; Solaria-1 €0.27 | €0.68 | async only | €50 free credit valid 1 year; translation +€0.05/h |
| Soniox (v6) | $0.10 | $0.12 | included | language ID + translation included |
| Google Chirp 3 (STT V2) | $0.96 ($0.016/min); "dynamic batch" $0.18 ($0.003/min) | $0.96 | batch only, pt-BR only | |
| Azure AI Speech | batch $0.18; fast transcription $0.36; MAI-Transcribe-2 promo $0.10 | real-time $1.00 | real-time add-on (price not retrievable) | 5 free audio hours/month (F0); official page rendered "$-" placeholders |
| Groq-hosted Whisper | large-v3-turbo $0.04; large-v3 $0.111 | n/a (fast batch) | none | 10 s minimum billing per request |
| Mistral Voxtral 3 | Mini Transcribe 3 $0.21 ($0.0035/min); Small Transcribe 3 $0.24 ($0.004/min) | Mini Transcribe Realtime 3 $0.48 ($0.008/min) | batch models | released 20 Oct 2026, "Public Preview" |

Sources for each row follow.

- Deepgram: streaming Nova-3 monolingual $0.0077/min, Nova-3 multilingual $0.0092/min, Flux English $0.0077/min, Flux multilingual $0.0078/min; pre-recorded Nova-3 monolingual $0.0043/min, multilingual $0.0052/min, hosted Whisper Large $0.0048/min; speaker diarization is "Included" for pre-recorded and +$0.0020/min for streaming; $200 free credit, non-expiring, no card; billed per second. Page gives no effective date for the rates. — [Deepgram pricing](https://deepgram.com/pricing)
- Deepgram Nova-3 monolingual language list includes "Portuguese: `pt`, `pt-BR`, `pt-PT`"; the multilingual list includes `pt`; Flux's `flux-general-multi` covers Portuguese (`pt`). The fetched page did not state whether automatic language detection is available for streaming. — [Deepgram models & languages overview](https://developers.deepgram.com/docs/models-languages-overview)
- AssemblyAI: Universal-3.5 Pro $0.21/h, Universal-2 $0.15/h (pre-recorded); Universal-3.6 Pro Realtime $0.45/h base, Universal-Streaming English and Multilingual $0.15/h (billed on WebSocket-open time, not audio sent); diarization +$0.02/h async standard, +$0.065/h async "experimental", +$0.12/h streaming; Speaker Identification +$0.02/h; $50 free credits. — [AssemblyAI pricing](https://www.assemblyai.com/pricing)
- AssemblyAI Universal-3.5 Pro lists "Brazilian Portuguese" and "European Portuguese" and says it "automatically recognizes regional speech patterns when using the base language code"; Universal-2 puts Portuguese in its "High accuracy" tier (defined as ≤10% WER); language detection with fallback is configured via `speech_models: ["universal-3-5-pro","universal-2"]` + `language_detection: true`. The only code-mixing example mentioned is English–Spanish ("Spanglish"). — [AssemblyAI supported languages](https://www.assemblyai.com/docs/pre-recorded-audio/supported-languages)
- OpenAI per-minute estimates: gpt-transcribe $0.0045, gpt-4o-transcribe $0.006, gpt-4o-mini-transcribe $0.003, gpt-4o-transcribe-diarize $0.006, Whisper $0.006, gpt-live-transcribe $0.017, gpt-realtime-whisper $0.017, gpt-realtime-translate $0.034. gpt-realtime audio tokens: $32 in / $64 out per 1M. — [OpenAI API pricing](https://developers.openai.com/api/docs/pricing)
- OpenAI model status: `gpt-transcribe` is the recommended model for recorded speech (supports `languages` list, `prompt`, `keywords`, streaming of a file, returns detected languages); `gpt-4o-transcribe`, `gpt-4o-mini-transcribe`, `gpt-4o-transcribe-diarize` and `whisper-1` are all marked Deprecated and, with `/v1/audio/translations`, "shut down on February 26, 2027". `gpt-live-transcribe` is the recommended live model. File limit 25 MB. Only `whisper-1` supports `timestamp_granularities[]` (word timestamps). — [OpenAI speech-to-text guide](https://developers.openai.com/api/docs/guides/speech-to-text)
- OpenAI diarization (deprecated `gpt-4o-transcribe-diarize`): `response_format=diarized_json`; requires `chunking_strategy` for audio >30 s; accepts `known_speaker_names[]` + `known_speaker_references[]` with "up to four short audio references" of 2–10 s each; no prompt support; not available in Realtime sessions. — [OpenAI speech-to-text guide](https://developers.openai.com/api/docs/guides/speech-to-text)
- ElevenLabs API pricing page: Scribe v2 $0.20/h and Scribe v2 Realtime $0.22/h at every tier; free tier includes about 4 h 30 min of Scribe v2 / 2 h 30 min of realtime; Starter ($6/mo) includes 30 h / 27 h; Creator ($22/mo) 110 h / 100 h. (The fetch tool matched unlabeled table rows to plan tiers by order — verify before quoting plan inclusions.) — [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- ElevenLabs Scribe v3 (blog dated 10 Nov 2026), all vendor claims: 27% fewer word errors than Scribe v2 across 102 languages (internal FLEURS variant); diarization error 12% lower overall and 17% lower with 3+ speakers; Scribe v3 Live brings diarization to realtime for the first time and "adds a multilingual mode for conversations that switch languages mid-sentence"; English realtime DER 3.1% vs 5.9–7.3% for other realtime models tested; keyterm prompting up to 1,000 terms. No Portuguese figure, no price, no latency number in the post. — [ElevenLabs Scribe v3 blog](https://elevenlabs.io/blog/scribe-v3)
- Speechmatics list prices per hour: Melia 1 $0.24 pre-recorded / $0.40 real-time; Enhanced $0.75 / $0.80; Standard $0.45 / $0.45; Linden 1 (voice agents) $0.30 real-time; $100 free credits; diarization on all pre-recorded models but not on Melia 1 real-time; "language labeling" only on Melia 1 and Oak 1; translation is a $0.65/h add-on. — [Speechmatics pricing](https://www.speechmatics.com/pricing)
- Gladia self-serve: async €0.16/h on Solaria-3 and €0.27/h on Solaria-1 (0–100 h/month), real-time €0.68/h; €50 free credits valid one year; diarization is "Async only"; translation add-on €0.05/h. — [Gladia pricing](https://www.gladia.io/pricing)
- Gladia positioning (search-result snippets of Gladia pages, not page-verified): Solaria-3 is an async-only "depth" model for English, French, German, Spanish and Italian (Portuguese not listed); Solaria-1 is the 100+-language model with mid-conversation code-switching that labels every word with a language code; vendor latency claims range from <103 ms partials to ~300 ms finals. — [Gladia code-switching page](https://www.gladia.io/product/audio-intelligence/code-switching); [Gladia real-time page](https://www.gladia.io/product/speech-to-text-api/real-time)
- Soniox: $0.10/h async, $0.12/h real-time (about 30,000 audio tokens per hour at $1.50 / $2.00 per 1M); diarization, language identification, formatting and translation (60+ languages, same call) are bundled at no extra charge; no free tier stated on the page. — [Soniox pricing](https://soniox.com/pricing)
- Soniox language identification: per-token `language` field via `enable_language_identification: true`; tags "align with sentence boundaries" (a single foreign word inside a sentence keeps the sentence's tag); language hints recommended; in real time tags can be temporarily wrong and are "revised as more speech context arrives". The page does not mention regional variants. — [Soniox language identification docs](https://docs.soniox.com/stt/concepts/language-identification)
- Soniox vendor claims for Portuguese (2026 "real-world YouTube audio" study, 60 languages): Soniox 1.25% WER vs AssemblyAI 1.74%, Google 2.84%, ElevenLabs Scribe v2 Realtime 3.16%, OpenAI 3.24%. These are Soniox marketing pages (search snippets), not independent. — [Soniox vs OpenAI (Portuguese)](https://soniox.com/compare-stt/soniox-vs-openai/portuguese); [Soniox vs AssemblyAI (Portuguese)](https://soniox.com/compare-stt/soniox-vs-assemblyai/portuguese)
- Google Speech-to-Text V2: $0.016/min standard recognition for the first 500,000 min/month; "Dynamic Batch" $0.003/min for jobs that can wait up to 24 h (search-result snippet of the official page; the direct fetch returned only the page title). — [Google Speech-to-Text pricing](https://cloud.google.com/speech-to-text/pricing)
- Google Chirp 3: pt-BR is GA for transcription and diarization; pt-PT is GA for transcription but is not in the diarization language list; diarization is BatchRecognize-only; automatic language detection via `language_codes=["auto"]` or a list of expected locales; BatchRecognize handles ~1 min–1 h (20 min with word timestamps); word-level timestamps cause "some transcription degradation"; regions `us` and `eu`. — [Google Chirp 3 docs](https://docs.cloud.google.com/speech-to-text/docs/models/chirp-3)
- Azure AI Speech official pricing page lists real-time, batch, fast transcription, "LLM speech", MAI-Transcribe-2 (footnote "Limited-time promotional offer till 12/31/2026") and MAI-Transcribe-1.5, but every price rendered as "$-" in the fetch; free F0 tier is 5 audio hours/month of real-time; single language identification is free, continuous language ID and diarization are per-hour real-time add-ons. — [Azure Speech pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/)
- Azure numbers from third parties (search snippets, as of 18 Oct 2026): real-time $1/h, batch $0.18/h, fast transcription $0.36/h; MAI-Transcribe-2 is reported at a promotional $0.10/h through end of 2026 by one source and $0.54/h (East US retail) by another — conflicting. — [developersdigest Azure speech](https://www.developersdigest.tech/models/speech/azure); [ai2.work on MAI-Transcribe-2](https://ai2.work/blog/microsoft-mai-transcribe-2-cuts-transcription-to-10-cents-an-hour)
- Groq: `whisper-large-v3-turbo` $0.04/h (speed factor 216, no translation), `whisper-large-v3` $0.111/h (speed factor 189, translation to English only); 25 MB file limit on free tier / 100 MB on dev tier; minimum 10 s billed per request; no diarization or speaker features listed. — [Groq speech-to-text docs](https://console.groq.com/docs/speech-to-text)
- Mistral Voxtral Mini Transcribe 3: "$0.0035 /Min", released 2026-10-20, status Public Preview, timestamps supported, vendor claims "strong transcription and diarization performance". — [Mistral docs: Voxtral Mini Transcribe 3](https://docs.mistral.ai/models/voxtral-mini-transcribe-3-0.md)
- Voxtral 3 family per secondary coverage (search snippet): Small Transcribe 3 $0.004/min; Mini Transcribe Realtime 3 $0.008/min with configurable 80–2,400 ms delay; 50+ languages batch, 35+ realtime. — [FourWeekMBA on Voxtral 3](https://fourweekmba.com/ai-mistrals-voxtral-3-transcribes-speech-from-0-0035-a-minute/)

**Independent accuracy ranking (English-centric, not Portuguese)**
- Artificial Analysis AA-WER (lower is better), with speed factor and US$ per 1,000 minutes: Scribe v3 1.9% / 74x / $3.33; MAI-Transcribe-2 2.0% / 310x / $1.67; Voxtral Small Transcribe 3 2.1% / $4.00; Scribe v2 2.2% / $3.67; Voxtral Mini Transcribe 3 2.2% / $3.50; Gemini 3.5 Transcribe 2.6% / $5.00; Universal-3.5 Pro 3.0% / $3.50; Soniox v6 Async 3.0% / $1.66; Solaria-3 3.2% / $2.98; GPT Transcribe 3.3% / $4.50; Speechmatics Enhanced 4.0% / $12.50; GPT-4o Transcribe 4.0% / $6.00; Whisper Large v3 (fal.ai) 4.1%; Chirp 3 4.3% / $16.00; Parakeet TDT 0.6B v3 4.5% / 665x; Whisper Large v3 Turbo (Groq) 4.6% / 335x / $0.67; Speechmatics Melia 4.9% / $4.00; Deepgram Nova-3 5.2% / 511x / $4.30. — [Artificial Analysis speech-to-text](https://artificialanalysis.ai/speech-to-text)

### Inferences
- The independent ranking is English-weighted, so it cannot be read as a Portuguese ranking; it does show that the accuracy spread among top batch APIs (about 2–5% AA-WER) is small compared with the spread in price (10x) and in features (diarization, speaker ID, variant handling).
- For a mixed pt-BR/pt-PT/EN meeting, the feature-complete low-cost options on paper are Soniox (diarization + per-token language ID + translation bundled at $0.10–0.12/h), AssemblyAI Universal-3.5 Pro ($0.23/h with diarization; explicit BR and EU Portuguese), ElevenLabs Scribe ($0.20/h, diarization included) and Deepgram Nova-3 multilingual ($0.31/h batch, diarization included). Google Chirp 3 is the weakest fit: 4–9x the price and no diarization for pt-PT.
- Anything built today on OpenAI `gpt-4o-transcribe-diarize` or `whisper-1` has a hard end date of 26 Feb 2027; a new tool should target `gpt-transcribe` or another vendor.
- Streaming is where the price lists diverge most: Soniox $0.12/h and AssemblyAI Universal-Streaming Multilingual $0.27/h with diarization, versus Deepgram ~$0.58–0.67/h, Gladia €0.68/h, Speechmatics $0.40–0.80/h, OpenAI $1.02/h, Azure $1/h.

### Gaps
- No independent, public, 2026 Portuguese-specific benchmark of the cloud APIs was found; the only Portuguese head-to-head numbers are Soniox's own.
- No provider-published WER split between pt-BR and pt-PT was found for any cloud API.
- ElevenLabs Scribe v3 / v3 Live price, max speaker count and latency were not on the pages read (Artificial Analysis lists Scribe v3 at $3.33 per 1,000 min, i.e. about $0.20/h, which matches the "Scribe v2" figure on ElevenLabs' own page — the pricing page may simply not have been renamed yet).
- Whether OpenAI `gpt-transcribe` offers diarization or word timestamps is not stated in the guide read.
- Azure's exact official prices (page showed placeholders) and the post-promotion MAI-Transcribe-2 price are unverified.
- Deepgram automatic language detection for streaming, Speechmatics' diarization speaker limit and Portuguese locale handling, Gladia Portuguese accuracy, and whether Google's $0.003/min dynamic batch applies to Chirp 3 were not confirmed.
- Streaming latency figures are vendor claims only (Gladia), or absent (most others).

---

## 2. Local / open-source models: Portuguese accuracy, speed on CPU vs GPU, memory, licenses

### Takeaway
On a GPU-less laptop the realistic local choices are Whisper large-v3-turbo (about 1.4x real time on an 8-core 2020 laptop CPU, FLEURS-pt WER ~4.2%) for quality, or NVIDIA Parakeet TDT 0.6B v3 (about 13–14x real time on the same CPU, FLEURS-pt WER ~5.0%) for speed; with a mid-range NVIDIA GPU, faster-whisper runs large models at 12x–46x real time in under 5 GB of VRAM. Parakeet v3 and Canary-1b-v2 do support Portuguese, and notably were trained on European Portuguese.

### Cited Findings

**Portuguese accuracy and laptop speed (one consistent third-party benchmark)**
- Handy's model benchmark for Portuguese (FLEURS test split, Q8_0 quantization, hardware: AMD Ryzen 4750U laptop APU; speed = multiples of real time on Vulkan iGPU / on CPU):
  - Voxtral-Mini-3B-2507: 3.84% WER, 1.1x / 0.6x, 4.66 GB
  - Voxtral-Mini-4B-Realtime-2602: 3.87%, 0.8x / 0.6x, 4.41 GB
  - whisper-large-v3: 3.88%, 2.0x / 1.0x, 1.55 GB
  - whisper-large-v3-turbo: 4.17%, 3.1x / 1.4x, 0.83 GB
  - Qwen3-ASR-1.7B: 4.37%, 4.1x / 2.5x
  - canary-1b-v2: 4.50%, 14.1x / 8.3x, 1.07 GB
  - parakeet-tdt-0.6b-v3: 4.96%, 25.1x / 13.7x, 0.69 GB
  - whisper-medium: 5.07%, 4.1x / 1.9x
  - cohere-transcribe-03-2026: 5.18%, 8.1x / 4.3x
  - whisper-small: 7.65%, 11.7x / 5.9x, 0.25 GB
  - nemotron-3.5-asr-streaming-0.6b: 8.52%, 17.1x / 10.6x
  - whisper-base: 13.91%; whisper-tiny: 24.07%
  — [Handy model benchmarks: Portuguese](https://models.handy.computer/languages/pt)
- NVIDIA Parakeet TDT 0.6B v3: 25 European languages including Portuguese; Portuguese WER 4.76% (FLEURS), 7.50% (MLS), 3.96% (CoVoST); automatic language detection without prompting; word and segment timestamps; "At least 2GB RAM"; up to 24 min per pass with full attention or up to 3 h with local attention; chunked streaming script available; CC-BY-4.0; Linux is the preferred OS. The card notes "training data uses European Portuguese while most benchmarks use Brazilian Portuguese". — [nvidia/parakeet-tdt-0.6b-v3 model card](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3)
- NVIDIA Canary-1b-v2: 978M parameters; 25 languages including Portuguese; speech translation from 24 languages into English and from English into 24 languages; averages 8.40% WER on FLEURS-25; needs "at least 6GB RAM"; CC-BY-4.0; source language is passed explicitly in the examples (no automatic detection described); same European-Portuguese training-data note. — [nvidia/canary-1b-v2 model card](https://huggingface.co/nvidia/canary-1b-v2)

**Whisper family: sizes, speed, memory, licenses**
- OpenAI Whisper reference sizes: large 1550M params, ~10 GB VRAM, 1x; turbo 809M, ~6 GB, ~8x; medium 769M, ~5 GB, ~2x; small 244M, ~2 GB, ~4x (speeds measured on English on an A100). "The `turbo` model is not trained for translation tasks" and returns the original language even with `--task translate`. Code and weights are MIT-licensed. — [openai/whisper README](https://github.com/openai/whisper)
- faster-whisper (CTranslate2), 13 minutes of audio, large-v2, RTX 3070 Ti 8 GB: openai/whisper fp16 2m23s / 4708 MB; faster-whisper fp16 1m03s / 4525 MB; faster-whisper fp16 batch 8: 17 s / 6090 MB; faster-whisper int8 59 s / 2926 MB; int8 batch 8: 16 s / 4500 MB. — [SYSTRAN/faster-whisper README](https://github.com/SYSTRAN/faster-whisper)
- faster-whisper on CPU (Intel i7-12700K, 8 threads), `small` model, 13 minutes of audio: openai/whisper fp32 6m58s / 2335 MB RAM; whisper.cpp 2m05s / 1049 MB; faster-whisper int8 1m42s / 1477 MB; faster-whisper int8 batch 8: 51 s / 3608 MB. The README has no CPU numbers for large-v3 or turbo. — [SYSTRAN/faster-whisper README](https://github.com/SYSTRAN/faster-whisper)
- faster-whisper on Windows with NVIDIA: needs cuBLAS and cuDNN 9 for CUDA 12; the pip install route for those libraries is labeled Linux-only, and for Windows the README points to the Purfview whisper-standalone-win archive of DLLs placed on PATH; MIT license; built-in Silero VAD filter, word timestamps, `BatchedInferencePipeline`; no separate FFmpeg install needed. — [SYSTRAN/faster-whisper README](https://github.com/SYSTRAN/faster-whisper)
- whisper.cpp: memory about 852 MB (small), 2.1 GB (medium), 3.9 GB (large); GPU backends include CUDA (`-DGGML_CUDA=1`), Vulkan (`-DGGML_VULKAN=1`, cross-vendor, so it also covers AMD/Intel GPUs), OpenVINO (x86 CPUs and Intel integrated/discrete GPUs); Windows builds via MSVC or MinGW; integer quantization supported; built-in Silero VAD (`--vad`, model silero-v6.2.0); `whisper-stream` microphone example sampling every ~0.5 s; experimental tinydiarize speaker-turn markers (English `small.en-tdrz` only); MIT license. — [ggml-org/whisper.cpp README](https://github.com/ggml-org/whisper.cpp)
- WhisperX: batched faster-whisper + wav2vec2 forced alignment + pyannote diarization, "70x realtime with large-v2", "<8GB gpu memory for large-v2 with beam_size=5"; diarization uses `speaker-diarization-community-1` and requires a Hugging Face token; default torchaudio alignment models are named for en/fr/de/es/it with "many other languages via Hugging Face"; README warns "Overlapping speech is not handled particularly well by whisper nor whisperx" and "Diarization is far from perfect"; GPU use requires CUDA toolkit 12.8; BSD-2-Clause. — [m-bain/whisperX README](https://github.com/m-bain/whisperX)
- Groq's own figures for hosted Whisper: large-v3 10.3% WER, large-v3-turbo 12% WER (dataset not specified on the page) — i.e. turbo is slightly less accurate than full large-v3. — [Groq speech-to-text docs](https://console.groq.com/docs/speech-to-text)

**Voxtral open weights, Kyutai, Moonshine**
- Voxtral Mini 4B Realtime 2602 is open-weights under Apache 2.0 (≈3.4B language model + ≈970M audio encoder); described as an 8.87 GB download; one source says BF16 weights need a GPU with ≥16 GB, while community 4-bit quantizations are ~4.4 GB; third-party metadata lists 13 languages including Portuguese (search snippets, official card not read). — [Voxtral-Mini-4B-Realtime-2602 on Hugging Face](https://huggingface.co/mistralai/Voxtral-Mini-4B-Realtime-2602); [Simon Willison on Voxtral 2](https://simonwillison.net/2026/Feb/4/voxtral-2/)
- Kyutai STT: `stt-1b-en_fr` (English and French, ~500 ms delay) and an English-only 2.6B model — no Portuguese (search snippet). — [Kyutai STT](https://kyutai.org/stt)
- Moonshine v2 (Feb 2026) is a streaming-encoder family for latency-critical edge use; the language-specific "Flavors of Moonshine" models cover Arabic, Chinese, Japanese, Korean, Ukrainian and Vietnamese — Portuguese support was not confirmed (search snippets). — [Moonshine v2 paper](https://arxiv.org/abs/2602.12241); [Flavors of Moonshine](https://arxiv.org/html/2509.02523v1)

**European vs Brazilian Portuguese with Whisper**
- CAMÕES benchmark (ASRU 2025; 46 h of European-Portuguese test data across domains): zero-shot Whisper large-v3 with VAD ("WhisperLv3-X") had the best overall European-Portuguese result at 19.2% WER and the best Brazilian zero-shot result at 24.6% (different test sets, so not comparable across columns); fine-tuning on 425 h of European Portuguese brought it to 12.5% (35% relative gain) but degraded Brazilian performance to 27.2%; a Brazilian-fine-tuned model scored 24.5% on European Portuguese; on comparable domains zero-shot models "tend to perform better on BP than EP", which the authors attribute to greater Brazilian exposure in pre-training. — [CAMÕES paper (arXiv 2508.19721)](https://arxiv.org/html/2508.19721v1)
- A January 2025 EURASIP journal paper reported 5.11% WER for Whisper on a 500-hour European Portuguese dataset (search snippet; conditions differ from CAMÕES). — [EURASIP JASMP article record](https://doaj.org/article/eba8888c4d1c443091722512eab58292)
- Whisper's tokenizer has exactly one Portuguese entry, `"pt": "portuguese"`, among 100 languages; there is no pt-BR or pt-PT code. — [openai/whisper tokenizer.py](https://raw.githubusercontent.com/openai/whisper/main/whisper/tokenizer.py)

### Inferences
- CPU-only is feasible for after-the-meeting batch work but not for live large-model transcription: on an 8-core 2020 laptop CPU, large-v3-turbo at ~1.4x real time means a 1-hour meeting takes ~43 minutes; Parakeet v3 at ~13.7x takes ~4.5 minutes; whisper-small at ~5.9x takes ~10 minutes (derived from the Handy table). A newer CPU will be faster, but these are the only laptop-class figures found.
- For live captions without a GPU, only the small/fast models have headroom (Parakeet v3, Canary-1b-v2, whisper-small/base, Nemotron 3.5 streaming); Whisper large/turbo on CPU has essentially no real-time margin.
- With an NVIDIA GPU of 6–8 GB, faster-whisper large models run at roughly 12x real time sequentially and ~46x batched (13 min in 63 s / 17 s on an RTX 3070 Ti), so a 1-hour meeting is ~1.5–5 minutes. int8 brings VRAM under 3 GB, which fits 4 GB laptop GPUs.
- For non-NVIDIA laptops (Intel/AMD integrated graphics), whisper.cpp with Vulkan or OpenVINO is the documented acceleration path; the Handy numbers suggest roughly a 2x gain over CPU on an AMD iGPU.
- Because Parakeet v3/Canary v2 were trained on European Portuguese while Whisper leans Brazilian, a tool serving both accents could reasonably test both families on the user's own recordings; no source measured this head-to-head.
- FLEURS-style WERs (4–5%) are read speech; CAMÕES numbers (19–25% zero-shot) show how much worse real, multi-domain Portuguese can be. Meeting audio from laptops/headsets will sit somewhere between and must be measured locally.

### Gaps
- No published CPU-only real-time factor for faster-whisper large-v3 / large-v3-turbo on a named laptop CPU was found (searched twice); the Handy table (whisper.cpp-style Q8_0 on a Ryzen 4750U) is the only laptop-class source.
- "parakeet-ultra" and "orukeet" appear in the Handy table as top fast picks for Portuguese (4.16% / 4.56% WER, ~13x CPU) but their origin, license and maintainers were not verified.
- distil-whisper: no Portuguese results found; the faster-whisper README only reports English/YT-Commons figures for distil-large-v3. (Not verified this session: whether any multilingual distil-whisper checkpoint covers Portuguese.)
- Whisper large-v3-turbo's Portuguese WER on Common Voice, and a controlled pt-PT vs pt-BR WER for the same model on matched test sets, were not found.
- Whether WhisperX ships a default Portuguese alignment model was not confirmed from the README (the full list is in `alignment.py`, not read).
- Official Voxtral Realtime language list / VRAM and Moonshine v2 language list were not read directly.

---

## 3. Language handling: auto-detection, forcing a language, pt-BR + pt-PT in one call, code-switching, translation

### Takeaway
"Portuguese" is one language to almost every engine: Whisper has a single `pt` token, and only Deepgram, Google and AssemblyAI expose or acknowledge the BR/PT distinction. Mixed BR+PT speakers in one call are therefore an accent-robustness problem, not a language-ID problem, while PT↔EN switching is handled either by per-segment detection (Whisper-style) or natively by token-level multilingual models (Soniox, Gladia Solaria-1, Deepgram multilingual, Scribe v3 Live, Voxtral).

### Cited Findings
- Whisper: language is set with `--language`; English translation with `--task translate`; the low-level API pads/trims audio to 30 s and calls `detect_language`; `transcribe()` slides a 30-second window over the file. — [openai/whisper README](https://github.com/openai/whisper)
- Whisper has no regional Portuguese codes (single `pt`). — [openai/whisper tokenizer.py](https://raw.githubusercontent.com/openai/whisper/main/whisper/tokenizer.py)
- Whisper's built-in translation only targets English, and the turbo model cannot translate at all. — [openai/whisper README](https://github.com/openai/whisper); Groq confirms the hosted translations endpoint "accepts only 'en'" and only on large-v3 — [Groq speech-to-text docs](https://console.groq.com/docs/speech-to-text)
- OpenAI's `/v1/audio/translations` (whisper-1, English output only) is deprecated until 26 Feb 2027; the migration target is `gpt-realtime-translate`. `gpt-transcribe` takes a `languages` list (ISO 639-1 codes; regional codes only for `zh`) and returns detected languages. — [OpenAI speech-to-text guide](https://developers.openai.com/api/docs/guides/speech-to-text)
- Streaming Whisper auto-detection bias: WhisperLiveKit defaults to `--language auto` but warns it "tends to bias towards English"; it says Voxtral's per-chunk detection is "more reliable and does not bias towards English"; its Canary backend uses NVIDIA's AmberNet language-ID model. — [WhisperLiveKit README](https://github.com/QuentinFuxa/WhisperLiveKit)
- Parakeet TDT v3 auto-detects language with no prompt; Canary-1b-v2 is given the source language explicitly. — [Parakeet v3 card](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3); [Canary-1b-v2 card](https://huggingface.co/nvidia/canary-1b-v2)
- Variant handling in cloud APIs: Deepgram Nova-3 accepts `pt`, `pt-BR`, `pt-PT` — [Deepgram languages](https://developers.deepgram.com/docs/models-languages-overview); Google Chirp 3 has pt-BR and pt-PT locales and accepts a list of expected locales or `auto` — [Chirp 3 docs](https://docs.cloud.google.com/speech-to-text/docs/models/chirp-3); AssemblyAI Universal-3.5 Pro "automatically recognizes regional speech patterns when using the base language code" for Brazilian and European Portuguese — [AssemblyAI languages](https://www.assemblyai.com/docs/pre-recorded-audio/supported-languages)
- Code-switching: Soniox tags language per token but aligned to sentence boundaries, with hints recommended — [Soniox language ID docs](https://docs.soniox.com/stt/concepts/language-identification); Gladia Solaria-1 labels every word with a language code and lets you list expected languages (search snippet) — [Gladia code-switching](https://www.gladia.io/product/audio-intelligence/code-switching); Scribe v3 Live adds a mid-sentence multilingual mode (vendor claim) — [Scribe v3 blog](https://elevenlabs.io/blog/scribe-v3); Deepgram's multilingual Nova-3 list and Flux multilingual include Portuguese — [Deepgram languages](https://developers.deepgram.com/docs/models-languages-overview)
- Translation of the transcript: Soniox includes translation across 60+ languages in the same call at no extra cost — [Soniox pricing](https://soniox.com/pricing); Gladia +€0.05/h — [Gladia pricing](https://www.gladia.io/pricing); Speechmatics +$0.65/h, up to 5 target languages — [Speechmatics pricing](https://www.speechmatics.com/pricing); OpenAI gpt-realtime-translate $0.034/min — [OpenAI pricing](https://developers.openai.com/api/docs/pricing); locally, Canary-1b-v2 translates X→EN and EN→X for 24 languages — [Canary-1b-v2 card](https://huggingface.co/nvidia/canary-1b-v2); WhisperLiveKit offers `--target-language` via NLLB ("200 languages") or a streaming LLM sidecar — [WhisperLiveKit README](https://github.com/QuentinFuxa/WhisperLiveKit); SimulStreaming cascades Whisper with EuroLLM 9B for 35 target languages — [SimulStreaming README](https://github.com/ufal/SimulStreaming)
- Evidence that accent, not code, drives the BR/PT gap: models fine-tuned on one variety degrade on the other (EP-tuned Whisper 27.2% on BP; BP-tuned 24.5% on EP), while training on all varieties "performs comparably to variety-specific models". — [CAMÕES paper](https://arxiv.org/html/2508.19721v1)

### Inferences
- With Whisper-family models you cannot force "pt-PT" vs "pt-BR"; you can only force `pt`. The output spelling/orthography will follow whatever the decoder prefers (the sources suggest a Brazilian lean). A prompt/context string in the desired variant, or an LLM post-pass, is the only lever — this is my inference; no source measured its effect on variant spelling.
- For a call with both Brazilian and Portuguese speakers, forcing `pt` is safe and avoids per-chunk language flapping; picking a variant-specific code (Deepgram `pt-BR` vs `pt-PT`, Google locale) forces a choice that will disadvantage one group, so the generic `pt` / multilingual model is the more defensible default.
- For PT+EN meetings on Whisper, the practical approaches are (a) force `pt` and accept that English phrases are transcribed imperfectly, or (b) segment with VAD and run language detection per segment, restricted to {pt, en}; short segments make detection less reliable and Whisper auto mode is documented to bias toward English.
- For translating a finished transcript into another language (e.g., pt→en summary or en→pt), an LLM post-translation step is more flexible than Whisper's English-only `translate` task; several APIs bundle translation cheaply (Soniox free, Gladia €0.05/h).

### Gaps
- No source quantified code-switching accuracy for Portuguese–English specifically, for any engine.
- No source documents what orthographic variant (pt-BR vs pt-PT spelling/vocabulary) Whisper or the cloud APIs emit for European speakers, nor whether prompts reliably steer it.
- How Deepgram's `pt-BR` vs `pt-PT` models differ in accuracy on the "wrong" accent is undocumented.

---

## 4. Diarization ("who spoke when")

### Takeaway
The open-source default is pyannote `speaker-diarization-community-1` (pyannote.audio 4.x, CC-BY-4.0, runs offline on CPU or GPU) with DER around 11–27% on standard meeting/conversation benchmarks; the hosted pyannoteAI Precision models cut that by roughly a quarter to a half for about €0.10/h. For real time, NVIDIA Streaming Sortformer handles at most 4 speakers, and the September 2026 Nemotron-3-Diarization extends this to 8 speakers with markedly better reported accuracy.

### Cited Findings
- pyannote benchmark (DER %, no forgiveness collar, overlapped speech included; updated 2025-09) — legacy 3.1 / community-1 / precision-2: AMI headset 18.8 / 17.0 / 12.9; AMI single distant mic 22.7 / 19.9 / 15.6; DIHARD 3 21.4 / 20.2 / 14.7; VoxConverse 11.2 / 11.2 / 8.5; CALLHOME 28.5 / 26.7 / 16.6; AISHELL-4 12.2 / 11.7 / 11.4; AliMeeting 24.5 / 20.3 / 15.2; MSDWild 25.4 / 22.8 / 17.3. — [pyannote/speaker-diarization-community-1 card](https://huggingface.co/pyannote/speaker-diarization-community-1)
- community-1 details: CC-BY-4.0; "Compatible with pyannote.audio 4.x"; gated on Hugging Face (accept conditions + token) but usable fully offline after cloning; `num_speakers`, `min_speakers`, `max_speakers` options; runs on CPU by default, GPU via `pipeline.to(torch.device("cuda"))`; returns an extra `exclusive_speaker_diarization` output (one speaker at a time) designed to simplify alignment with transcript timestamps; no speed figures on the card. — [pyannote/speaker-diarization-community-1 card](https://huggingface.co/pyannote/speaker-diarization-community-1)
- pyannoteAI hosted pricing: Precision-3 (batch) €0.112/h on Developer, €0.096/h on Starter; Community-1 hosted €0.035/h; Live-1 (streaming) €0.198/h / €0.170/h; STT orchestration (speaker-attributed transcripts) €0.168/h, or €0.146/h with your own STT; Developer plan €19/month including €19 of usage credit; Starter €99/month; free trial described as 150 hours and 10 voiceprints for one month. The page now lists Precision-3, not Precision-2. — [pyannoteAI pricing](https://www.pyannote.ai/pricing)
- NVIDIA Streaming Sortformer (`diar_streaming_sortformer_4spk-v2`): maximum 4 speakers, "performance degrades on recordings with 5 and more speakers"; latency presets 0.32 s, 1.04 s, 10 s, 30.4 s (RTF 0.180 / 0.093 / 0.005 / 0.002 on an RTX 6000 Ada); at 1.04 s latency DER 13.24% on DIHARD III 1–4 speakers but 42.56% on 5–9 speakers, 18.91% full; CALLHOME 2-speaker 6.57%, 4-speaker 12.44%; trained primarily on English, "Performance may degrade on non-English speech"; CC-BY-4.0; ~117M parameters. — [nvidia/diar_streaming_sortformer_4spk-v2 card](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2)
- NVIDIA Nemotron-3-Diarization (released 23 Sep 2026; secondary coverage, search snippets): ~100M-parameter open-weight model, up to 8 speakers, streaming and offline; reported DIHARD III DER 12.73% offline (vs 19.09% for the previous Sortformer) and 13.55% streaming at 0.32 s latency; 22.18% on a small set of 5–8-speaker conversations; license reported as OpenMDW-1.1, with a separately gated "preview" checkpoint under an evaluation-only license. — [Unite.AI on Nemotron-3-Diarization](https://www.unite.ai/nvidia-releases-nemotron-3-diarization-open-weight-speaker-model/); [RuntimeWire](https://runtimewire.com/article/nvidia-nemotron-diarization-eight-speakers-open-weights)
- WhisperLiveKit uses Streaming Sortformer as its default real-time diarization backend and marks diart as "[Not recommended]" (diart limited to Python 3.11/3.12). — [WhisperLiveKit README](https://github.com/QuentinFuxa/WhisperLiveKit)
- sherpa-onnx offers ONNX speaker diarization built from `sherpa-onnx-pyannote-segmentation-3-0` (or `reverb-diarization-v1`) segmentation plus 3D-Speaker or NeMo speaker-embedding models, with int8 variants and bindings for C/C++/C#/Go/Java/JS/Kotlin/Python/Rust/Swift. — [sherpa-onnx speaker diarization docs](https://k2-fsa.github.io/sherpa/onnx/speaker-diarization/index.html)
- Built-in cloud diarization (see section 1 for sources): included in batch at Deepgram, ElevenLabs, Soniox, Speechmatics, Gladia (async only); add-on at AssemblyAI (+$0.02/h batch, +$0.12/h streaming) and Deepgram streaming (+$0.12/h); Google Chirp 3 batch-only and not for pt-PT; OpenAI only via the deprecated diarize model; none at Groq.
- Overlap and limits: WhisperX states "Overlapping speech is not handled particularly well" and "Diarization is far from perfect" — [WhisperX README](https://github.com/m-bain/whisperX); ElevenLabs claims Scribe v3 has 17% fewer diarization errors than v2 on recordings with 3+ speakers and a 3.1% English realtime DER (vendor claim) — [Scribe v3 blog](https://elevenlabs.io/blog/scribe-v3); Mistral's Voxtral Small Transcribe 3 is reported at 18.4% diarization cpWER (secondary source, search snippet) — [FourWeekMBA on Voxtral 3](https://fourweekmba.com/ai-mistrals-voxtral-3-transcribes-speech-from-0-0035-a-minute/)

### Inferences
- For 2–8-person Discord/Meet calls recorded as a single mixed track, expect open-source DER in the high teens to low twenties (AMI/DIHARD-like conditions), i.e. noticeable mislabeling around interruptions and short back-channels; passing a known speaker count (`num_speakers` or min/max) is the cheapest accuracy lever.
- Real-time diarization for more than 4 speakers was not practical with open models until Nemotron-3-Diarization; for 5–8-person meetings the safer design remains live transcript without reliable speaker labels plus an offline diarization pass afterwards.
- Sortformer's English-centric training is a risk for Portuguese meetings; pyannote's benchmarks are multilingual (Mandarin, French, English), which suggests less language sensitivity, but no Portuguese diarization benchmark was found.
- If the platform can provide separate per-speaker audio (Discord) or at least mic-vs-system channels, diarization error largely disappears for those channels (see section 5), which is worth more than any model upgrade.

### Gaps
- Benchmark numbers for pyannoteAI Precision-3 were not found (the public table still shows precision-2).
- CPU processing speed of community-1 (minutes per hour of audio on a laptop) is not published on the model card; not found elsewhere this session.
- diart's own latency/DER figures and sherpa-onnx diarization real-time factors on CPU were not retrieved.
- Maximum-speaker limits for the cloud APIs' diarization (Deepgram, AssemblyAI, Soniox, Speechmatics, ElevenLabs v3) were not confirmed.
- No diarization evaluation on Portuguese meeting audio was found for any system.
- The primary Nemotron-3-Diarization model card (exact license terms, hardware) was not read directly.

---

## 5. Speaker naming: turning "Speaker 1/2" into real names

### Takeaway
There are four practical routes, best combined: (1) avoid the problem with platform metadata — Discord gives per-user audio streams tagged with user IDs, Meet captions carry speaker names in the DOM; (2) label "me" for free by keeping microphone and system audio as separate channels; (3) keep a local voice-print database (speaker embeddings + cosine similarity) so a speaker labeled once is recognized in later meetings; (4) LLM inference of names from transcript content as a fallback. In the cloud, real voice enrollment exists at Speechmatics and pyannoteAI (and in OpenAI's deprecated diarize model); AssemblyAI's "Speaker Identification" is content-based, and Azure Speaker Recognition was retired on 30 Sep 2025.

### Cited Findings

**Cloud speaker identification / enrollment**
- Speechmatics speaker identification: enroll speakers from 5–30 s clips (ideally solo speech; multiple clips in different conditions improve robustness); identifiers are then passed to jobs and output is labeled with your names; works in Batch, Realtime and Agent modes; not supported on Melia 1 or Oak 1; max 50 speaker identifiers per session; identifiers are tied to the model version and "must be regenerated whenever a model is updated". — [Speechmatics speaker identification docs](https://docs.speechmatics.com/speech-to-text/features/speaker-identification)
- pyannoteAI voiceprints: `POST /v1/voiceprint` with an audio sample of "at most 30 seconds" containing only the target speaker; `POST /v1/identify` with audio plus an array of `{label, voiceprint}`; `matching.threshold` 0–100 (default 0; docs suggest 50–70 for stricter matching) and `matching.exclusive` (default true); pyannoteAI does not store voiceprints for you (job outputs deleted after 24 h) so the caller must keep them; billed on audio duration with a 20-second minimum per identify job and per voiceprint created; docs warn a voiceprint "can match someone even when that person is absent", so send only expected participants. — [pyannoteAI voiceprint tutorial](https://docs.pyannote.ai/tutorials/identification-with-voiceprints)
- pyannoteAI lists speaker identification and voiceprints at €0.015 per unit (unit not clearly stated on the page). — [pyannoteAI pricing](https://www.pyannote.ai/pricing)
- OpenAI `gpt-4o-transcribe-diarize`: `known_speaker_names[]` + `known_speaker_references[]`, up to four reference clips of 2–10 s — but the model is deprecated and shuts down 26 Feb 2027. — [OpenAI speech-to-text guide](https://developers.openai.com/api/docs/guides/speech-to-text)
- AssemblyAI Speaker Identification needs "no voice enrollment": it is content-based, infers who is speaking from the conversation and applies names or roles you supply (`speaker_type: "name" | "role"`, optional descriptions); names "cannot be inferred if they never appear in the transcript"; requires diarization; +$0.02/h. — [AssemblyAI speaker identification docs](https://www.assemblyai.com/docs/speech-understanding/speaker-identification); [AssemblyAI pricing](https://www.assemblyai.com/pricing)
- Azure AI Speaker Recognition was retired on 30 September 2025 ("Your applications won't be able to use speaker recognition after this date"); it had been a limited-access feature with new registrations paused; no direct Microsoft replacement was announced (search snippets). — [Microsoft Learn: speaker recognition](https://learn.microsoft.com/en-us/azure/cognitive-services/speaker-recognition/home); [Picovoice on the retirement](https://picovoice.ai/blog/microsoft-azure-ai-speaker-recognition-alternatives/)

**Local voice-print building blocks**
- SpeechBrain `spkrec-ecapa-voxceleb` (ECAPA-TDNN, trained on VoxCeleb1+2): 0.80% EER on cleaned VoxCeleb1-test; the card gives no performance warranty on other data (search snippet). — [speechbrain/spkrec-ecapa-voxceleb](https://huggingface.co/speechbrain/spkrec-ecapa-voxceleb)
- WeSpeaker: ECAPA-TDNN (c1024) 0.728% EER and ResNet34 0.723% EER on VoxCeleb1-O-clean after large-margin fine-tuning and AS-Norm, scored with cosine similarity; a ResNet293 reaches 0.447%; models export to ONNX (search snippet). — [WeSpeaker repository](https://github.com/wenet-e2e/wespeaker/)
- sherpa-onnx ships speaker-identification models (release tag "speaker-recongition-models") with Python examples and pairs 3D-Speaker or NeMo embedding models with its diarization pipeline. — [sherpa-onnx speaker identification docs](https://k2-fsa.github.io/sherpa/onnx/speaker-identification/index.html); [sherpa-onnx speaker diarization docs](https://k2-fsa.github.io/sherpa/onnx/speaker-diarization/index.html)
- pyannote community-1 runs offline and exposes speaker-count controls; it is the diarizer WhisperX uses, whose README does not document an embeddings-output option. — [pyannote community-1 card](https://huggingface.co/pyannote/speaker-diarization-community-1); [WhisperX README](https://github.com/m-bain/whisperX)

**Platform metadata**
- Discord: a bot receives separate decoded audio per speaker tagged with the user ID ("Discord's voice gateway hands you per-user PCM streams via voice_recv, each one tagged with the speaker's user_id"); one project opens one STT session per speaker; the known weak spot is a hot mic picking up a second person in the room (search snippet). — [discli release post](https://www.producthunt.com/p/discli/v0-9-0-is-out-discli-can-now-join-discord-voice-calls-and-transcribe-them-live)
- A community guide describes the Discord pipeline as per-user receive → decode → resample to mono 16 kHz → per-user VAD → per-user STT → labeled transcript, and warns that voice receive is the fragile step (search snippet). — [Hugging Face forum thread](https://discuss.huggingface.co/t/how-do-i-make-stt-work-for-my-ai-vtuber-on-discord-vc-calls/175621)
- The Craig bot records each Discord participant on a separate track; Discord has no native voice-channel transcription (search snippet). — [Sonix guide to transcribing Discord recordings](https://sonix.ai/resources/?p=3451)
- Google Meet: caption-scraping tools enable captions and observe the caption container; speaker labels appear in the caption DOM but not in a stable machine-readable form, and scrapers break when Google changes the UI (search snippet). — [Recall.ai: transcripts from Google Meet, developer edition](https://recall.ai/blog/how-to-get-transcripts-from-google-meet-developer-edition)
- Open implementations: Recall.ai's Chrome extension watches the caption DOM on meet.google.com — [recallai/chrome-recording-transcription-extension](https://github.com/recallai/chrome-recording-transcription-extension); a local recorder selects the captions region by ARIA label and takes the first span as the speaker name, warning that class names change — [S. Anand's write-up](https://www.s-anand.net/blog/google-meet-captions-local-transcript-recorder/); Granola attributes speakers by combining speaker activity with participant names shown in Meet (search snippets) — [Granola docs](https://docs.granola.ai/help-center/taking-notes/speaker-attribution-google-meet)

### Inferences
- Recommended layering for a personal tool (my synthesis): Discord → run as a bot and use per-user streams (names are free, diarization unnecessary); Google Meet → capture caption DOM speaker names/timings as a naming signal and align them to the audio-based diarization clusters by time overlap; everything else → mic-vs-loopback split to tag "me", then voice-print matching for the remote side.
- Local voice-print database design (my synthesis, standard practice not spelled out in a single source): after diarization, compute one embedding per speaker cluster (mean of segment embeddings from an ECAPA-TDNN / WeSpeaker / TitaNet model), compare by cosine similarity with stored per-person centroids, auto-assign above a threshold, otherwise ask the user once and store/average the new embedding. Since pyannoteAI itself warns that a voiceprint can match an absent person and recommends sending only expected participants, the local equivalent is to restrict candidates to the meeting's invite/participant list.
- The cosine threshold must be calibrated on the user's own audio: published EERs (~0.7–0.8%) are for clean VoxCeleb verification, not for compressed, overlapping meeting audio; headset-vs-laptop mic changes for the same person will lower similarity, so storing several embeddings per person (as Speechmatics recommends for enrollment clips) is advisable.
- Embeddings are model-specific: Speechmatics requires regeneration on model updates, and the same holds locally if the embedding model is swapped — keep a few seconds of reference audio per person so prints can be recomputed.
- LLM name inference (the AssemblyAI approach, reproducible with any LLM over a diarized transcript) only works when names are spoken ("Thanks, Ana") and inherits every diarization error; it is a good pre-fill for the "label once" UI, not a replacement for voice prints.
- Voice prints are biometric data; local-only storage avoids sending them to a provider (pyannoteAI's model of returning the voiceprint for the caller to store is compatible with this, but the audio still transits their API).

### Gaps
- No source gave a recommended cosine-similarity threshold or measured cross-meeting identification accuracy on real meeting audio for ECAPA/WeSpeaker/TitaNet/Resemblyzer; Resemblyzer and TitaNet model cards were not read.
- sherpa-onnx's registration/search API details and example thresholds were not on the pages read (they live in the repo's Python examples).
- Whether Soniox, Deepgram, ElevenLabs or Gladia offer voice-enrollment speaker identification was not confirmed (nothing found on the pages read).
- Tactiq's and other commercial note-takers' exact attribution methods were not found; Google Meet's official API routes for speaker-attributed transcripts were not researched here.
- Legal/consent requirements for storing voice prints (LGPD/GDPR) are out of scope and not researched.

---

## 6. Real-time pipeline design

### Takeaway
The standard architecture is VAD-gated chunking (Silero VAD costs <1 ms per 30 ms chunk on one CPU thread) feeding either a streaming-policy Whisper (AlignAtt/SimulStreaming, successor to LocalAgreement/whisper_streaming) or a natively streaming model, with WhisperLiveKit as the most complete open-source bundle (streaming ASR + Sortformer diarization + translation). Streaming large Whisper realistically needs a GPU (SimulStreaming recommends ≥10 GB VRAM), so on an unknown or GPU-less laptop the robust pattern is "cheap live rough transcript (small local model or a cloud streaming API) + high-quality batch pass with diarization after the meeting".

### Cited Findings
- Silero VAD: "One audio chunk (30+ ms) takes less than 1ms to be processed on a single CPU thread"; ~2 MB JIT model; 8 kHz and 16 kHz; trained on corpora covering "over 6000 languages"; MIT license (the page also shows a conflicting CC BY-NC badge text — verify); PyTorch or ONNX Runtime. — [snakers4/silero-vad](https://github.com/snakers4/silero-vad)
- VAD is already integrated in the main local engines: faster-whisper's `vad_filter` uses Silero and by default removes silence longer than 2 s (enabled by default in batched mode) — [faster-whisper README](https://github.com/SYSTRAN/faster-whisper); whisper.cpp has `--vad` with a Silero v6.2.0 model and tunable thresholds — [whisper.cpp README](https://github.com/ggml-org/whisper.cpp)
- SimulStreaming (Charles University UFAL) merges Simul-Whisper and Whisper-Streaming, calls Whisper-Streaming "our previous release", and is "~5-times faster" thanks to the AlignAtt policy ("the best-performing in 2025"); LocalAgreement ("confirms the longest common prefix of the output of two subsequent updates") is "the second best-performing policy"; supports large-v3; "Recommended HW is GPU with at least 10G VRAM"; on CPU it "would be too slow for real-time"; MIT license; no absolute latency figures given. — [ufal/SimulStreaming](https://github.com/ufal/SimulStreaming)
- WhisperLiveKit: self-hosted real-time STT server (Apache-2.0, `pip install whisperlivekit`, WebSocket at `ws://localhost:8000/asr`, "OpenAI/Deepgram-compatible APIs"); default policy SimulStreaming/AlignAtt, alternative LocalAgreement; backends faster-whisper, mlx-whisper, vanilla whisper, Voxtral, Canary, FunASR, Qwen3-ASR; default model `small`; diarization via Streaming Sortformer; translation via NLLB or an LLM sidecar; no concrete latency numbers (its charts were measured on an NVIDIA H100) and no mention of Windows. — [QuentinFuxa/WhisperLiveKit](https://github.com/QuentinFuxa/WhisperLiveKit)
- whisper.cpp `whisper-stream` does naive sliding-window microphone transcription (e.g. `--step 500 --length 5000`) and needs SDL2. — [whisper.cpp README](https://github.com/ggml-org/whisper.cpp)
- Natively streaming models: Parakeet v3 supports chunked streaming via a NeMo script (example: 2 s chunks, 2 s right context, 10 s left context) — [Parakeet v3 card](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3); Mistral's realtime Voxtral has a configurable 80–2,400 ms delay (secondary source) — [FourWeekMBA on Voxtral 3](https://fourweekmba.com/ai-mistrals-voxtral-3-transcribes-speech-from-0-0035-a-minute/); Streaming Sortformer diarization runs at 0.32–1.04 s latency — [Sortformer card](https://huggingface.co/nvidia/diar_streaming_sortformer_4spk-v2)
- Cloud streaming constraints relevant to pipeline design: AssemblyAI bills streaming by WebSocket-open time, not audio sent — [AssemblyAI pricing](https://www.assemblyai.com/pricing); Soniox real-time language tags can be revised as context arrives — [Soniox language ID docs](https://docs.soniox.com/stt/concepts/language-identification); Gladia and Google provide diarization only in batch — [Gladia pricing](https://www.gladia.io/pricing), [Chirp 3 docs](https://docs.cloud.google.com/speech-to-text/docs/models/chirp-3); Speechmatics Melia 1 has no real-time diarization — [Speechmatics pricing](https://www.speechmatics.com/pricing)
- Laptop feasibility data for the live leg: on a Ryzen 4750U CPU, whisper-small runs ~5.9x real time, Parakeet v3 ~13.7x, Canary-1b-v2 ~8.3x, large-v3-turbo ~1.4x. — [Handy Portuguese benchmarks](https://models.handy.computer/languages/pt)

### Inferences
- Two-pass design fits the constraints well: live pass = Silero VAD → small/fast local model (Parakeet v3 or whisper-small on CPU; turbo on GPU) or a cheap streaming API (Soniox $0.12/h; AssemblyAI Universal-Streaming Multilingual $0.15/h) for on-screen captions; final pass after the call = full recording → best batch model + diarization + speaker naming → replaces the rough transcript. The final pass is where accuracy, diarization and names matter, and batch is both cheaper and more accurate everywhere.
- On Windows, WhisperLiveKit and SimulStreaming are documented with Linux/GPU assumptions; expect to run them under WSL2 or to assemble a lighter pipeline directly on faster-whisper/whisper.cpp/sherpa-onnx, which have explicit Windows paths. This is an inference from the absence of Windows notes, not a tested fact.
- Naive chunking (transcribe every N seconds independently) cuts words at boundaries and loses context; VAD-aligned segments (cut on pauses, cap at ~15–30 s) avoid most of this at the cost of latency equal to utterance length, which is acceptable for a meeting-notes use case.
- Recording mic and system audio as separate channels from the start serves three purposes at once: "me" labeling, echo/overlap separation, and the option to send only the remote channel to diarization.

### Gaps
- No measured end-to-end latency numbers for WhisperLiveKit/SimulStreaming on consumer GPUs or CPUs were found; WhisperLive (Collabora) was not researched.
- No source confirmed WhisperLiveKit or NeMo-based streaming running natively on Windows 11.
- Windows audio-capture specifics (WASAPI loopback for system audio, per-app capture) belong to an adjacent research area and were not covered here.

---

## 7. Rough cost example: ~40 hours/month of meetings

### Takeaway
At 40 audio hours per month, batch cloud transcription with diarization costs roughly US$4–15/month on most modern APIs (Soniox ≈ $4, Groq Whisper ≈ $1.60–4.44 without diarization, AssemblyAI ≈ $7–9, ElevenLabs ≈ $8, Mistral ≈ $8–10, OpenAI ≈ $11, Deepgram ≈ $10–12), versus about $38–40 on Google Chirp 3 or Azure real-time; fully live streaming with diarization ranges from about $5 (Soniox) to $40+ (OpenAI, Azure). Local processing has zero marginal cost but takes roughly 3–30 hours of laptop compute per month on CPU depending on the model.

### Cited Findings
All figures are simple multiplications of the list prices cited in section 1 (40 h = 2,400 min); calculations are mine.

| Option | Unit price used | 40 h/month | Source |
|---|---|---|---|
| Groq whisper-large-v3-turbo (batch, no diarization) | $0.04/h | $1.60 | [Groq docs](https://console.groq.com/docs/speech-to-text) |
| Groq whisper-large-v3 (batch, no diarization) | $0.111/h | $4.44 | [Groq docs](https://console.groq.com/docs/speech-to-text) |
| Soniox async (diarization, language ID, translation included) | $0.10/h | $4.00 | [Soniox pricing](https://soniox.com/pricing) |
| Soniox real-time (same inclusions) | $0.12/h | $4.80 | [Soniox pricing](https://soniox.com/pricing) |
| Azure MAI-Transcribe-2 (promo until 31 Dec 2026; conflicting reports) | $0.10/h | $4.00 | [ai2.work](https://ai2.work/blog/microsoft-mai-transcribe-2-cuts-transcription-to-10-cents-an-hour) |
| AssemblyAI Universal-2 + diarization | $0.15 + $0.02 | $6.80 | [AssemblyAI pricing](https://www.assemblyai.com/pricing) |
| Gladia Solaria-3 async (diarization incl.; Portuguese support unconfirmed) | €0.16/h | €6.40 | [Gladia pricing](https://www.gladia.io/pricing) |
| Azure batch transcription (third-party figure) | $0.18/h | $7.20 | [developersdigest](https://www.developersdigest.tech/models/speech/azure) |
| Google dynamic batch (applicability to Chirp 3 unconfirmed) | $0.003/min | $7.20 | [Google pricing](https://cloud.google.com/speech-to-text/pricing) |
| ElevenLabs Scribe v2 (diarization incl.) | $0.20/h | $8.00 | [ElevenLabs API pricing](https://elevenlabs.io/pricing/api) |
| Mistral Voxtral Mini Transcribe 3 | $0.0035/min | $8.40 | [Mistral docs](https://docs.mistral.ai/models/voxtral-mini-transcribe-3-0.md) |
| ElevenLabs Scribe v2 Realtime | $0.22/h | $8.80 | [ElevenLabs API pricing](https://elevenlabs.io/pricing/api) |
| AssemblyAI Universal-3.5 Pro + diarization | $0.21 + $0.02 | $9.20 | [AssemblyAI pricing](https://www.assemblyai.com/pricing) |
| Speechmatics Melia 1 batch | $0.24/h | $9.60 | [Speechmatics pricing](https://www.speechmatics.com/pricing) |
| Mistral Voxtral Small Transcribe 3 (secondary source) | $0.004/min | $9.60 | [FourWeekMBA](https://fourweekmba.com/ai-mistrals-voxtral-3-transcribes-speech-from-0-0035-a-minute/) |
| Deepgram Nova-3 monolingual batch (diarization incl.) | $0.0043/min | $10.32 | [Deepgram pricing](https://deepgram.com/pricing) |
| AssemblyAI Universal-Streaming Multilingual + streaming diarization | $0.15 + $0.12 | $10.80 | [AssemblyAI pricing](https://www.assemblyai.com/pricing) |
| OpenAI gpt-transcribe | $0.0045/min | $10.80 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| Gladia Solaria-1 async | €0.27/h | €10.80 | [Gladia pricing](https://www.gladia.io/pricing) |
| Deepgram Nova-3 multilingual batch (diarization incl.) | $0.0052/min | $12.48 | [Deepgram pricing](https://deepgram.com/pricing) |
| OpenAI gpt-4o-transcribe-diarize / whisper-1 (deprecated) | $0.006/min | $14.40 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| Speechmatics Standard batch | $0.45/h | $18.00 | [Speechmatics pricing](https://www.speechmatics.com/pricing) |
| Mistral Voxtral Mini Transcribe Realtime 3 (secondary source) | $0.008/min | $19.20 | [FourWeekMBA](https://fourweekmba.com/ai-mistrals-voxtral-3-transcribes-speech-from-0-0035-a-minute/) |
| AssemblyAI Universal-3.6 Pro Realtime + streaming diarization | $0.45 + $0.12 | $22.80 | [AssemblyAI pricing](https://www.assemblyai.com/pricing) |
| Deepgram Nova-3 streaming + diarization (mono / multilingual) | $0.0097 / $0.0112 per min | $23.28 / $26.88 | [Deepgram pricing](https://deepgram.com/pricing) |
| Gladia real-time (no diarization) | €0.68/h | €27.20 | [Gladia pricing](https://www.gladia.io/pricing) |
| Speechmatics Enhanced batch / real-time | $0.75 / $0.80 | $30.00 / $32.00 | [Speechmatics pricing](https://www.speechmatics.com/pricing) |
| Google Chirp 3 standard | $0.016/min | $38.40 | [Google pricing](https://cloud.google.com/speech-to-text/pricing) |
| Azure real-time (third-party figure; diarization add-on extra) | $1.00/h | $40.00 | [developersdigest](https://www.developersdigest.tech/models/speech/azure) |
| OpenAI gpt-live-transcribe | $0.017/min | $40.80 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| pyannoteAI Precision-3 diarization only (add to any STT) | €0.112/h, but €19/month minimum plan | €4.48 usage inside a €19 plan | [pyannoteAI pricing](https://www.pyannote.ai/pricing) |
| Local (faster-whisper / whisper.cpp / Parakeet + pyannote community-1) | $0 marginal | $0 + electricity/time | [faster-whisper](https://github.com/SYSTRAN/faster-whisper); [pyannote community-1](https://huggingface.co/pyannote/speaker-diarization-community-1) |

- Free allowances that matter at this scale: Deepgram $200 non-expiring credit — [Deepgram pricing](https://deepgram.com/pricing); AssemblyAI $50 — [AssemblyAI pricing](https://www.assemblyai.com/pricing); Speechmatics $100 — [Speechmatics pricing](https://www.speechmatics.com/pricing); Gladia €50 valid one year — [Gladia pricing](https://www.gladia.io/pricing); Azure 5 real-time hours/month — [Azure pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/); ElevenLabs Starter $6/month includes ~30 h of Scribe (row mapping inferred by the fetch tool) — [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- Local compute time basis: large-v3-turbo ~1.4x real time and Parakeet v3 ~13.7x on a Ryzen 4750U CPU — [Handy Portuguese benchmarks](https://models.handy.computer/languages/pt); large-v2 at ~12x (sequential) to ~46x (batched) on an RTX 3070 Ti — [faster-whisper README](https://github.com/SYSTRAN/faster-whisper)

### Inferences
- At 40 h/month the absolute cost difference between "good" cloud options is a few dollars; the decision should be driven by Portuguese accuracy on the user's own recordings, diarization/speaker-ID features, and privacy, not price. Deepgram's $200 credit alone covers roughly 16–19 months of batch at this volume (my arithmetic: $200 / $10.32–12.48).
- Local CPU time for 40 h of audio (my arithmetic from the Handy figures): ~29 h with large-v3-turbo, ~3 h with Parakeet v3, ~7 h with whisper-small — plus diarization time, for which no CPU figure was found. With a mid-range NVIDIA GPU, transcription drops to roughly 1–3.5 h per month.
- A hybrid is cheap: local live captions + cloud batch final pass at $4–12/month; or fully local with a cloud fallback only for difficult recordings.
- Live cloud streaming for every meeting is the only configuration where monthly cost becomes material (up to ~$40), and AssemblyAI's socket-open billing means idle/silent time is also charged.

### Gaps
- Taxes, currency conversion (BRL/EUR) and any minimum-charge or plan requirements beyond those listed were not researched.
- Azure and Google rows rely on third-party or snippet-level price confirmation; ElevenLabs Scribe v3 pricing is unpublished on the pages read.
- LLM costs for post-processing (summaries, translation, name inference) are not included.
- No electricity/hardware-amortization estimate was made for the local option.
