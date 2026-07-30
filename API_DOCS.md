# External API Documentation

Live-tested against `31.59.138.209` on 2026-07-28.

## Overview

| Service | Base URL | Purpose |
|---------|----------|---------|
| **Pronunciation Evaluation** | `http://31.59.138.209:8000` | Score a user's audio against a target word/pronunciation |
| **Text-to-Speech (TTS)** | `http://31.59.138.209:8001` | Convert text into spoken audio |

Both servers support **CORS** (`Access-Control-Allow-Origin: *`).

---

## 1. Pronunciation Evaluation API

### `POST /evaluate`

Scores how closely an uploaded audio clip matches a target pronunciation.

#### Request

**Content-Type:** `multipart/form-data`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | file (binary) | **Yes** | Audio file to evaluate. Must be a supported audio format (WAV works; plain text fails). |
| `word` | string | One of these* | English word or phrase to compare against (e.g. `vase`, `hello how are you`). |
| `ipa` | string | One of these* | Target pronunciation in IPA (e.g. `/v eɪ s/`). |
| `arpabet` | string | One of these* | Target pronunciation in ARPAbet (e.g. `V EY S`). |

\*At least one of `word`, `ipa`, or `arpabet` is required.

#### Example

```bash
curl -X POST http://31.59.138.209:8000/evaluate \
  -F "file=@vase.wav" \
  -F "word=vase"
```

Alternate targets:

```bash
# By ARPAbet
curl -X POST http://31.59.138.209:8000/evaluate \
  -F "file=@vase.wav" \
  -F "arpabet=V EY S"

# By IPA
curl -X POST http://31.59.138.209:8000/evaluate \
  -F "file=@vase.wav" \
  -F "ipa=/v eɪ s/"
```

#### Success Response

**HTTP 200** — `Content-Type: application/json`

```json
{
  "ok": true,
  "mode": "evaluation",
  "schema_version": "gop_result_v1",
  "input": {
    "filename": "vase.wav",
    "word": "vase",
    "expected_arpabet": "V EY S",
    "expected_ipa": "/v eɪ s/",
    "audio_duration_sec": 0.832,
    "resolved_words": [
      { "text": "vase", "arpabet": "V EY S", "ipa": "/v eɪ s/" }
    ]
  },
  "scores": {
    "overall_score": 0.9967,
    "communication_score": 0.9967,
    "detail_score": 0.9967
  },
  "recognized": {
    "arpabet_like": "V EY S",
    "ipa_like": "/v eɪ s/"
  },
  "phonemes": [
    {
      "index": 0,
      "expected": {
        "arpabet": "V",
        "ipa": "v",
        "category": "V_SOUND",
        "label": "/v/"
      },
      "display_score": 0.9985,
      "detail_score": 0.9985,
      "communication_score": 0.9985,
      "display_score_type": "normalized_margin_score",
      "weight": 1.1,
      "acoustic_evidence": {
        "expected_probability": 0.992,
        "closest_competitor": {
          "arpabet": "F",
          "ipa": "f",
          "category": "F_SOUND",
          "probability": 0.0015
        },
        "probability_margin": 0.9905,
        "log_probability_ratio": 6.4682
      },
      "diagnosis": {
        "status": "ok",
        "severity": "none",
        "issue_type": null,
        "message": "This sound was clear."
      }
    }
  ],
  "summary": {
    "main_issue_count": 0,
    "main_issues": [],
    "learner_message": "The pronunciation was clear overall."
  }
}
```

#### Response Field Reference

| Field | Description |
|-------|-------------|
| `ok` | `true` on success |
| `mode` | Always `"evaluation"` |
| `schema_version` | `"gop_result_v1"` |
| `input.expected_arpabet` / `expected_ipa` | Resolved target pronunciation |
| `input.resolved_words` | Word breakdown for multi-word targets |
| `input.audio_duration_sec` | Duration of uploaded audio |
| `scores.overall_score` | Overall match, **0.0–1.0** (higher = better) |
| `scores.communication_score` | How understandable the speech is |
| `scores.detail_score` | Fine-grained phoneme accuracy |
| `recognized.arpabet_like` / `ipa_like` | What the model heard |
| `phonemes[]` | Per-phoneme breakdown with scores and diagnosis |
| `phonemes[].diagnosis.status` | `"ok"` or `"issue"` |
| `phonemes[].diagnosis.severity` | `"none"`, `"medium"`, or `"high"` |
| `phonemes[].diagnosis.issue_type` | e.g. `"phone_substitution"`, `"vowel_substitution"`, `"post_vocalic_r_coloring"` |
| `summary.main_issues[]` | Top problems found |
| `summary.learner_message` | Human-readable feedback |

#### Error Responses

| HTTP | Condition | Body |
|------|-----------|------|
| **400** | Missing target (`word`/`ipa`/`arpabet`) | `{"ok":false,"error":{"code":"missing_target","message":"Please provide a target pronunciation or word."}}` |
| **400** | Unsupported audio format | `{"ok":false,"error":{"code":"unsupported_audio","message":"This audio format is not supported."}}` |
| **400** | Invalid IPA/ARPAbet symbols | `{"ok":false,"error":{"code":"unsupported_pronunciation","message":"The provided pronunciation contains unsupported symbols."}}` |
| **422** | Missing `file` field | FastAPI validation: `{"detail":[{"type":"missing","loc":["body","file"],"msg":"Field required"}]}` |
| **405** | GET request | Method not allowed |

#### Notes

- **Multi-word phrases** are supported (`word=hello how are you` splits into multiple resolved words).
- **OpenAPI spec:** `http://31.59.138.209:8000/openapi.json`
- **Swagger UI:** `http://31.59.138.209:8000/docs`

#### Related Endpoints (same server)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/decode` | POST | Transcribe audio to ARPAbet/IPA (no scoring). Requires `file`. |
| `/resolve` | POST | Resolve `word` → ARPAbet/IPA. Form-urlencoded body. |
| `/pronounce` | POST | Returns **503** — not available on this server. |

**`/decode` success example:**

```json
{
  "ok": true,
  "mode": "decode",
  "recognized": {
    "arpabet_like": "V EY S",
    "ipa_like": "/v eɪ s/"
  }
}
```

**`/resolve` success example:**

```json
{
  "ok": true,
  "mode": "resolve",
  "target": {
    "arpabet": "V EY S",
    "ipa": "/v eɪ s/",
    "word": "vase",
    "resolved_words": [{ "text": "vase", "arpabet": "V EY S", "ipa": "/v eɪ s/" }]
  }
}
```

---

## 2. Text-to-Speech (TTS) API

### `POST /v1/audio/speech`

Converts text to speech and returns a WAV audio file.

#### Request

**Content-Type:** `application/json`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `input` | string | **Yes** | Text to speak. Must be non-empty. |
| `voice` | string | No | Voice ID. If omitted, server default is used. Invalid values → **422**. |
| `speed` | number | No | Speech rate multiplier. Tested: `1.5` produces shorter/faster audio. |
| `model` | string | No | Accepted (e.g. `"tts-1"`) but appears ignored. |
| `response_format` | string | No | Sent `"mp3"` but server still returned WAV — likely ignored. |

#### Example

```bash
curl -X POST http://31.59.138.209:8001/v1/audio/speech \
  -H "Content-Type: application/json" \
  -d "{\"input\":\"Hello, how are you?\"}" \
  --output speech.wav
```

With optional speed:

```bash
curl -X POST http://31.59.138.209:8001/v1/audio/speech \
  -H "Content-Type: application/json" \
  -d "{\"input\":\"Hello\",\"speed\":1.5}" \
  --output speech_fast.wav
```

#### Success Response

**HTTP 200**

| Header | Value |
|--------|-------|
| `Content-Type` | `audio/wav` |
| `Content-Disposition` | `attachment; filename="speech.wav"` |

**Audio format (verified):**

- Container: WAV (RIFF)
- Sample rate: **24000 Hz**
- Channels: **1 (mono)**
- Bit depth: **16-bit PCM**

Response body is raw binary audio — not JSON.

#### Error Responses

**HTTP 400** — `Content-Type: application/json`

| Condition | Body |
|-----------|------|
| Missing `input` | `{"error": "'input' must be a non-empty string"}` |
| Empty `input` (`""`) | Same as above |
| Wrong field name (`text` instead of `input`) | Same as above |
| Malformed JSON | `{"error": "Expecting property name enclosed in double quotes: ..."}` |
| Non-JSON body (e.g. `text/plain`) | `{"error": "Expecting value: line 1 column 1 (char 0)"}` |

**HTTP 422** — invalid `voice`:

```json
{"error": "Voice alloy not found in available voices"}
```

Tested invalid voices: `alloy`, `default`, `af`, `en_US-lessac-medium`, `en-us` — all rejected. There is **no public voices listing endpoint** (`/voices`, `/v1/voices` → 404).

#### Other Endpoints

| Endpoint | Method | Response |
|----------|--------|----------|
| `/health` | GET | `{"status":"ok"}` |
| `/v1/audio/speech` | OPTIONS | **204** with CORS headers |
| `/` | GET | 404 |

---

## Integration Guide

Typical flow for a pronunciation practice app:

```
1. User sees target word "vase"
2. TTS generates reference audio  →  POST :8001/v1/audio/speech  {"input":"vase"}
3. User records their attempt
4. Evaluate user's recording      →  POST :8000/evaluate  file + word=vase
5. Display scores + phoneme feedback from evaluate response
```

### TypeScript Example

```typescript
// TTS — returns a Blob
async function synthesizeSpeech(text: string, speed = 1.0): Promise<Blob> {
  const res = await fetch("http://31.59.138.209:8001/v1/audio/speech", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input: text, speed }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "TTS failed");
  }
  return res.blob(); // audio/wav
}

// Evaluate — returns scored JSON
async function evaluatePronunciation(
  audioBlob: Blob,
  word: string,
  filename = "recording.wav"
): Promise<EvaluationResult> {
  const form = new FormData();
  form.append("file", audioBlob, filename);
  form.append("word", word);

  const res = await fetch("http://31.59.138.209:8000/evaluate", {
    method: "POST",
    body: form,
  });

  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error?.message ?? data.detail?.[0]?.msg ?? "Evaluation failed");
  }
  return data;
}
```

### Score Interpretation

| Score range | Meaning |
|-------------|---------|
| **0.95 – 1.0** | Excellent match (tested: TTS "vase" vs target "vase" → 0.9967) |
| **0.80 – 0.95** | Good, minor issues |
| **< 0.80** | Significant mismatches; check `summary.main_issues` |
| **≈ 0.0** | Complete mismatch (tested: "Hello, how are you?" evaluated as "vase" → 0.0003) |

---

## Verified Test Results

| Test | Result |
|------|--------|
| TTS `"Hello, how are you?"` | 200, 57 KB WAV, ~1.2s audio |
| TTS `"vase"` → evaluate as `word=vase` | Score **0.9967** |
| TTS `"Hello..."` → evaluate as `word=vase` | Score **0.0003** (wrong word) |
| TTS output → evaluate as `word=hello` | Score **0.9855** (phrase partially matches) |
| Invalid file to `/evaluate` | 400 `unsupported_audio` |
| Missing `word` to `/evaluate` | 400 `missing_target` |
| TTS with `speed: 1.5` | 200, ~27 KB (vs 37 KB at default speed) |
