# Anvaya

A private family continuity platform for preserving people, traditions, recipes, rituals, stories, trusted contacts, and intergenerational knowledge.

## Runnable voice-knowledge POC

The repository now contains a zero-install vertical slice for:

```text
record voice -> upload original audio -> process -> review recipe -> retrieve from library
```

Requirements: Node.js 22.5 or later.

```bash
npm start
```

Open `http://127.0.0.1:8787` on the same computer. To test from a phone on the same Wi-Fi network, start with `ANVAYA_HOST=0.0.0.0 npm start` and open the computer's LAN IP. Browser microphone access normally requires HTTPS except on localhost, so a secure tunnel or deployed HTTPS URL is required for phone recording.

Run validation with:

```bash
npm run check
npm test
```

See [`docs/POC_ARCHITECTURE.md`](./docs/POC_ARCHITECTURE.md) for component boundaries and the production migration path.

## Enable real Whisper transcription

The default mode remains deterministic so the framework starts without downloading a model. For real local transcription on macOS:

```bash
brew install ffmpeg
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r services/api/python/requirements-whisper.txt
ANVAYA_TRANSCRIBER=whisper ANVAYA_WHISPER_MODEL=small npm start
```

The first transcription downloads the selected CTranslate2 Whisper model. The local defaults use CPU plus `int8` compute. A Linux GPU worker can instead use:

```bash
ANVAYA_TRANSCRIBER=whisper \
ANVAYA_WHISPER_MODEL=large-v3 \
ANVAYA_WHISPER_DEVICE=cuda \
ANVAYA_WHISPER_COMPUTE_TYPE=float16 \
npm start
```

The workflow deliberately pauses after transcription. A family member can correct regional ingredient names and quantities before approving the text for recipe structuring.

## Existing design prototype

The earlier framework-free mobile prototype remains in [`/prototype`](./prototype/) for visual and product-flow reference. Its records live only in browser `localStorage`; its AI responses are simulated. It is intentionally kept separate from the runnable POC framework.
