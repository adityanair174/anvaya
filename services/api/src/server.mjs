import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { loadConfig } from './config.mjs';
import { AnvayaDatabase } from './database.mjs';
import { LocalObjectStore } from './object-store.mjs';
import { createProcessor } from './processor.mjs';

const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.webm', 'audio/webm'],
  ['.ogg', 'audio/ogg'],
  ['.m4a', 'audio/mp4'],
  ['.mp3', 'audio/mpeg'],
  ['.wav', 'audio/wav'],
]);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function addCors(response) {
  response.setHeader('access-control-allow-origin', '*');
  response.setHeader('access-control-allow-methods', 'GET,POST,PUT,OPTIONS');
  response.setHeader('access-control-allow-headers', 'content-type,x-file-name');
}

function sendJson(response, status, payload) {
  addCors(response);
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

function sendFile(response, filePath, contentType) {
  response.writeHead(200, {
    'content-type': contentType,
    'cache-control': 'no-store',
  });
  fs.createReadStream(filePath).pipe(response);
}

async function readBuffer(request, maxBytes) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBytes) throw new HttpError(413, 'Audio file is larger than the POC limit');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readJson(request, maxBytes = 256 * 1024) {
  const buffer = await readBuffer(request, maxBytes);
  if (!buffer.length) return {};
  try {
    return JSON.parse(buffer.toString('utf8'));
  } catch {
    throw new HttpError(400, 'Request body must be valid JSON');
  }
}

function assertChoice(value, choices, field) {
  if (!choices.includes(value)) {
    throw new HttpError(400, `${field} must be one of: ${choices.join(', ')}`);
  }
}

function requireText(value, field, maxLength = 120) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, `${field} is required`);
  }
  return value.trim().slice(0, maxLength);
}

export function createApplication(overrides = {}) {
  const config = loadConfig(overrides);
  fs.mkdirSync(config.dataDir, { recursive: true });
  const database = new AnvayaDatabase(config.databasePath);
  const objectStore = new LocalObjectStore(config.mediaDir);
  const processor = createProcessor({ database, objectStore, config });

  async function handleApi(request, response, url) {
    if (request.method === 'OPTIONS') {
      addCors(response);
      response.writeHead(204);
      response.end();
      return;
    }

    if (request.method === 'GET' && url.pathname === '/api/health') {
      sendJson(response, 200, {
        status: 'ok',
        service: 'anvaya-poc-api',
        processing: {
          transcriber: config.transcriber,
          structurer: config.structurer,
          whisperModel: config.whisperModel,
          whisperDevice: config.whisperDevice,
        },
      });
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/captures') {
      const body = await readJson(request);
      const category = body.category ?? 'recipe';
      assertChoice(category, ['recipe', 'ritual', 'tradition', 'story', 'remedy', 'other'], 'category');
      const capture = database.createCapture({
        id: randomUUID(),
        familyId: 'demo-family',
        category,
        speakerName: requireText(body.speakerName, 'speakerName'),
        language: requireText(body.language ?? 'auto', 'language', 20),
        titleHint: typeof body.titleHint === 'string' ? body.titleHint.trim().slice(0, 160) : null,
      });
      sendJson(response, 201, {
        capture,
        upload: {
          method: 'PUT',
          url: `/api/captures/${capture.id}/audio`,
        },
      });
      return;
    }

    let match = url.pathname.match(/^\/api\/captures\/([^/]+)\/audio$/);
    if (request.method === 'PUT' && match) {
      const capture = database.getCapture(match[1]);
      if (!capture) throw new HttpError(404, 'Capture not found');
      if (capture.audioKey) throw new HttpError(409, 'Audio was already uploaded for this capture');
      const mimeType = String(request.headers['content-type'] ?? 'application/octet-stream');
      if (!mimeType.startsWith('audio/') && mimeType !== 'application/octet-stream') {
        throw new HttpError(415, 'Capture upload must be an audio file');
      }
      const buffer = await readBuffer(request, config.maxAudioBytes);
      if (!buffer.length) throw new HttpError(400, 'Audio upload is empty');
      const audioKey = objectStore.putAudio(capture.id, mimeType, buffer);
      const updated = database.attachAudio(capture.id, { audioKey, mimeType });
      sendJson(response, 200, {
        capture: updated,
        mediaUrl: `/api/media/${capture.id}`,
      });
      return;
    }

    match = url.pathname.match(/^\/api\/captures\/([^/]+)\/process$/);
    if (request.method === 'POST' && match) {
      const capture = database.getCapture(match[1]);
      if (!capture) throw new HttpError(404, 'Capture not found');
      if (!capture.audioKey) throw new HttpError(409, 'Upload audio before starting processing');
      const body = await readJson(request);
      const job = database.createJob({
        id: randomUUID(),
        captureId: capture.id,
        kind: 'transcribe',
        input: {
          transcriptHint:
            typeof body.transcriptHint === 'string' && body.transcriptHint.trim()
              ? body.transcriptHint.trim().slice(0, 20_000)
              : null,
        },
      });
      processor.enqueue(job.id);
      sendJson(response, 202, { job });
      return;
    }

    match = url.pathname.match(/^\/api\/transcripts\/([^/]+)$/);
    if (request.method === 'GET' && match) {
      const transcript = database.getTranscript(match[1]);
      if (!transcript || transcript.familyId !== 'demo-family') {
        throw new HttpError(404, 'Transcript not found');
      }
      sendJson(response, 200, { transcript });
      return;
    }

    if (request.method === 'PUT' && match) {
      const transcript = database.getTranscript(match[1]);
      if (!transcript || transcript.familyId !== 'demo-family') {
        throw new HttpError(404, 'Transcript not found');
      }
      const body = await readJson(request);
      const text = requireText(body.text, 'text', 50_000);
      const updated = database.updateTranscriptText(transcript.id, text);
      sendJson(response, 200, { transcript: updated });
      return;
    }

    match = url.pathname.match(/^\/api\/transcripts\/([^/]+)\/approve$/);
    if (request.method === 'POST' && match) {
      const transcript = database.getTranscript(match[1]);
      if (!transcript || transcript.familyId !== 'demo-family') {
        throw new HttpError(404, 'Transcript not found');
      }
      if (transcript.approved) throw new HttpError(409, 'Transcript was already approved');
      const approved = database.approveTranscript(transcript.id);
      const job = database.createJob({
        id: randomUUID(),
        captureId: approved.captureId,
        kind: 'structure',
        input: { transcriptId: approved.id },
      });
      processor.enqueue(job.id);
      sendJson(response, 202, { transcript: approved, job });
      return;
    }

    match = url.pathname.match(/^\/api\/jobs\/([^/]+)$/);
    if (request.method === 'GET' && match) {
      const job = database.getJob(match[1]);
      if (!job) throw new HttpError(404, 'Job not found');
      sendJson(response, 200, { job });
      return;
    }

    match = url.pathname.match(/^\/api\/knowledge\/([^/]+)\/approve$/);
    if (request.method === 'POST' && match) {
      const existing = database.getKnowledge(match[1]);
      if (!existing) throw new HttpError(404, 'Knowledge record not found');
      const record = database.approveKnowledge(existing.id);
      database.updateCaptureStatus(record.captureId, 'ready');
      sendJson(response, 200, { record });
      return;
    }

    match = url.pathname.match(/^\/api\/knowledge\/([^/]+)$/);
    if (request.method === 'GET' && match) {
      const record = database.getKnowledge(match[1]);
      if (!record || record.familyId !== 'demo-family') {
        throw new HttpError(404, 'Knowledge record not found');
      }
      sendJson(response, 200, { record });
      return;
    }

    if (request.method === 'GET' && url.pathname === '/api/knowledge') {
      const records = database.searchKnowledge({
        familyId: 'demo-family',
        query: url.searchParams.get('q') ?? '',
      });
      sendJson(response, 200, { records });
      return;
    }

    match = url.pathname.match(/^\/api\/media\/([^/]+)$/);
    if (request.method === 'GET' && match) {
      const capture = database.getCapture(match[1]);
      if (!capture?.audioKey || !objectStore.exists(capture.audioKey)) {
        throw new HttpError(404, 'Audio not found');
      }
      sendFile(
        response,
        objectStore.absolutePath(capture.audioKey),
        capture.mimeType || 'application/octet-stream',
      );
      return;
    }

    throw new HttpError(404, 'API route not found');
  }

  function handleStatic(response, url) {
    const relative = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\//, '');
    const requested = path.resolve(config.webDir, relative);
    const root = path.resolve(config.webDir) + path.sep;
    if (!requested.startsWith(root) || !fs.existsSync(requested) || fs.statSync(requested).isDirectory()) {
      throw new HttpError(404, 'Page not found');
    }
    sendFile(response, requested, mimeTypes.get(path.extname(requested)) ?? 'application/octet-stream');
  }

  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
    try {
      if (url.pathname.startsWith('/api/')) {
        await handleApi(request, response, url);
      } else {
        handleStatic(response, url);
      }
    } catch (error) {
      if (response.headersSent) {
        response.destroy(error instanceof Error ? error : undefined);
        return;
      }
      const status = error instanceof HttpError ? error.status : 500;
      const message = error instanceof Error ? error.message : 'Unexpected server error';
      if (status >= 500) console.error(error);
      sendJson(response, status, { error: message });
    }
  });

  function start() {
    return new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(config.port, config.host, () => {
        server.off('error', reject);
        resolve(server.address());
      });
    });
  }

  function stop() {
    return new Promise((resolve, reject) => {
      server.close((error) => {
        database.close();
        if (error) reject(error);
        else resolve();
      });
    });
  }

  return { config, database, objectStore, processor, server, start, stop };
}

const isEntrypoint = process.argv[1]
  && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  const application = createApplication();
  const address = await application.start();
  const host = address.address === '::' ? 'localhost' : address.address;
  console.log(`Anvaya POC is running at http://${host}:${address.port}`);

  const shutdown = async () => {
    await application.stop();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
