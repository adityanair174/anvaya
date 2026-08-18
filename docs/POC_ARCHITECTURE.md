# Anvaya voice-knowledge POC

This POC implements one vertical slice across the four architecture pillars:

```text
Browser capture -> audio upload -> transcription -> transcript review -> structuring -> recipe review -> family library search
```

## Components

| Pillar | POC component | Production replacement |
| --- | --- | --- |
| Capturing | `MediaRecorder` web client and binary upload endpoint | React Native recorder, encrypted local drafts, presigned multipart upload |
| Processing | FFmpeg audio preparation, durable job table, faster-whisper and structuring adapters | S3 event, SQS, CPU media worker, autoscaled GPU workers |
| Storage | Local object directory and SQLite | S3-compatible object store, PostgreSQL, pgvector |
| Retrieval | Family-scoped SQL text search and audio playback | Hybrid metadata/full-text/vector retrieval with ACL filtering |

The boundaries are deliberate. Object storage, transcription, structuring, and the database are behind small interfaces so they can be replaced without rewriting the capture and review flows.

## POC lifecycle

1. `POST /api/captures` creates the metadata record and returns an upload endpoint.
2. `PUT /api/captures/:id/audio` saves the untouched audio object.
3. `POST /api/captures/:id/process` creates a durable transcription job.
4. The worker prepares the phone audio, transcribes it, and creates a timestamped transcript.
5. `PUT /api/transcripts/:id` saves corrections and `POST /api/transcripts/:id/approve` starts structuring.
6. The structuring job uses only the approved transcript and creates a `pending_review` knowledge record.
7. `POST /api/knowledge/:id/approve` marks the human-reviewed record ready for family retrieval.
8. `GET /api/knowledge?q=...` retrieves records within the demo family boundary.

## Processing adapters

The default configuration is deliberately zero-dependency:

- `ANVAYA_TRANSCRIBER=demo` proves the orchestration using deterministic timestamped output.
- `ANVAYA_STRUCTURER=rules` proves schema-safe extraction and never invents missing quantities.

The first real-model integration point is already defined:

- `ANVAYA_TRANSCRIBER=whisper` normalizes the audio with FFmpeg, invokes the bundled Python worker, and requires `faster-whisper`.
- `ANVAYA_STRUCTURER=ollama` calls a local Ollama-compatible Qwen endpoint.

## Non-goals of this first slice

- Authentication and invitations
- Cloud deployment
- Resumable multipart uploads
- Background processing across multiple machines
- Semantic vector retrieval
- Production consent, deletion, and audit controls

Those belong in subsequent slices after the voice-to-reviewed-record loop is validated.
