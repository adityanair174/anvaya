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

## Existing design prototype

The earlier framework-free mobile prototype remains in [`/prototype`](./prototype/) for visual and product-flow reference. Its records live only in browser `localStorage`; its AI responses are simulated. It is intentionally kept separate from the runnable POC framework.
