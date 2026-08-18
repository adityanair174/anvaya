import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { createApplication } from '../src/server.mjs';

const transcript = `Take one cup of mixed vegetables and cut them into long pieces. Cook with turmeric and salt. Grind half a coconut with four green chillies and one teaspoon cumin. Add the coconut mixture. Add curry leaves and two tablespoons of coconut oil. Switch off the flame before adding half a cup of curd. Do not boil after adding the curd.`;

async function setup() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'anvaya-poc-'));
  const application = createApplication({
    host: '127.0.0.1',
    port: 0,
    dataDir,
    databasePath: path.join(dataDir, 'test.sqlite'),
    mediaDir: path.join(dataDir, 'media'),
    transcriber: 'demo',
    structurer: 'rules',
  });
  const address = await application.start();
  return {
    application,
    dataDir,
    baseUrl: `http://127.0.0.1:${address.port}`,
  };
}

async function request(baseUrl, pathname, options = {}) {
  const response = await fetch(baseUrl + pathname, options);
  const payload = await response.json();
  return { response, payload };
}

async function waitForJob(baseUrl, jobId) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const { payload } = await request(baseUrl, `/api/jobs/${jobId}`);
    if (['completed', 'failed'].includes(payload.job.status)) return payload.job;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error('Processing job did not finish');
}

test('voice capture completes the four-pillar POC flow', async (t) => {
  const context = await setup();
  t.after(async () => {
    await context.application.stop();
    fs.rmSync(context.dataDir, { recursive: true, force: true });
  });

  const created = await request(context.baseUrl, '/api/captures', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      category: 'recipe',
      speakerName: 'Lakshmi Amma',
      language: 'en',
      titleHint: "Amma's Avial",
    }),
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.capture.status, 'awaiting_audio');

  const captureId = created.payload.capture.id;
  const uploaded = await request(context.baseUrl, `/api/captures/${captureId}/audio`, {
    method: 'PUT',
    headers: { 'content-type': 'audio/webm' },
    body: Buffer.from('poc-audio-bytes'),
  });
  assert.equal(uploaded.response.status, 200);
  assert.equal(uploaded.payload.capture.status, 'uploaded');

  const started = await request(context.baseUrl, `/api/captures/${captureId}/process`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ transcriptHint: transcript }),
  });
  assert.equal(started.response.status, 202);

  const transcriptionJob = await waitForJob(context.baseUrl, started.payload.job.id);
  assert.equal(transcriptionJob.status, 'completed', transcriptionJob.error);
  assert.equal(transcriptionJob.kind, 'transcribe');
  assert.equal(transcriptionJob.stage, 'transcript_review');
  assert.equal(transcriptionJob.progress, 100);

  const transcriptResult = await request(
    context.baseUrl,
    `/api/transcripts/${transcriptionJob.transcriptId}`,
  );
  assert.equal(transcriptResult.payload.transcript.status, 'pending_review');
  assert.equal(transcriptResult.payload.transcript.text, transcript);
  assert.ok(transcriptResult.payload.transcript.segments[0].endMs > 0);

  const correctedText = transcript.replace('mixed vegetables', 'Kerala mixed vegetables');
  const corrected = await request(
    context.baseUrl,
    `/api/transcripts/${transcriptionJob.transcriptId}`,
    {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: correctedText }),
    },
  );
  assert.match(corrected.payload.transcript.text, /Kerala mixed vegetables/);

  const transcriptApproval = await request(
    context.baseUrl,
    `/api/transcripts/${transcriptionJob.transcriptId}/approve`,
    { method: 'POST' },
  );
  assert.equal(transcriptApproval.response.status, 202);
  assert.equal(transcriptApproval.payload.transcript.status, 'approved');

  const structureJob = await waitForJob(context.baseUrl, transcriptApproval.payload.job.id);
  assert.equal(structureJob.status, 'completed', structureJob.error);
  assert.equal(structureJob.kind, 'structure');
  assert.equal(structureJob.stage, 'knowledge_review');

  const knowledge = await request(context.baseUrl, `/api/knowledge/${structureJob.knowledgeId}`);
  assert.equal(knowledge.payload.record.status, 'pending_review');
  assert.equal(knowledge.payload.record.structured.category, 'recipe');
  assert.equal(knowledge.payload.record.structured.title, "Amma's Avial");
  assert.ok(knowledge.payload.record.structured.ingredients.length >= 7);
  assert.ok(knowledge.payload.record.structured.needsReview.length >= 1);
  assert.ok(knowledge.payload.record.structured.steps[0].sourceEndMs > 0);

  assert.match(knowledge.payload.record.transcript, /Kerala mixed vegetables/);

  const approved = await request(context.baseUrl, `/api/knowledge/${structureJob.knowledgeId}/approve`, {
    method: 'POST',
  });
  assert.equal(approved.payload.record.status, 'ready');
  assert.equal(approved.payload.record.approved, true);

  const search = await request(context.baseUrl, '/api/knowledge?q=coconut');
  assert.equal(search.payload.records.length, 1);
  assert.equal(search.payload.records[0].familyId, 'demo-family');

  const audioResponse = await fetch(`${context.baseUrl}/api/media/${captureId}`);
  assert.equal(audioResponse.status, 200);
  assert.equal(await audioResponse.text(), 'poc-audio-bytes');
});

test('processing cannot start until source audio is stored', async (t) => {
  const context = await setup();
  t.after(async () => {
    await context.application.stop();
    fs.rmSync(context.dataDir, { recursive: true, force: true });
  });

  const created = await request(context.baseUrl, '/api/captures', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      category: 'recipe',
      speakerName: 'Meera Aunty',
      language: 'ml',
    }),
  });
  const response = await request(
    context.baseUrl,
    `/api/captures/${created.payload.capture.id}/process`,
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' },
  );
  assert.equal(response.response.status, 409);
  assert.match(response.payload.error, /Upload audio/i);
});
