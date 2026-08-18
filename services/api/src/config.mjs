import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const repositoryRoot = path.resolve(here, '../../..');

export function loadConfig(overrides = {}) {
  const dataDir = path.resolve(
    overrides.dataDir ?? process.env.ANVAYA_DATA_DIR ?? path.join(repositoryRoot, 'runtime'),
  );

  return {
    host: overrides.host ?? process.env.ANVAYA_HOST ?? '127.0.0.1',
    port: Number(overrides.port ?? process.env.ANVAYA_PORT ?? 8787),
    dataDir,
    databasePath: overrides.databasePath ?? path.join(dataDir, 'anvaya.sqlite'),
    mediaDir: overrides.mediaDir ?? path.join(dataDir, 'media'),
    webDir: overrides.webDir ?? path.join(repositoryRoot, 'apps/poc-web'),
    maxAudioBytes:
      Number(overrides.maxAudioMb ?? process.env.ANVAYA_MAX_AUDIO_MB ?? 25) * 1024 * 1024,
    transcriber: overrides.transcriber ?? process.env.ANVAYA_TRANSCRIBER ?? 'demo',
    structurer: overrides.structurer ?? process.env.ANVAYA_STRUCTURER ?? 'rules',
    whisperModel: overrides.whisperModel ?? process.env.ANVAYA_WHISPER_MODEL ?? 'small',
    ollamaUrl: overrides.ollamaUrl ?? process.env.ANVAYA_OLLAMA_URL ?? 'http://127.0.0.1:11434',
    ollamaModel: overrides.ollamaModel ?? process.env.ANVAYA_OLLAMA_MODEL ?? 'qwen3:4b',
  };
}

