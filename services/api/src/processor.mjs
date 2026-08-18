import path from 'node:path';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

const DEMO_TRANSCRIPT = `First take one cup of mixed vegetables: raw banana, yam, carrot and beans. Cut everything into long pieces. Cook them with turmeric, salt and a little water until just tender. Grind half a coconut with four green chillies and one teaspoon cumin. Add this coconut mixture to the vegetables. Keep the flame low. Then add curry leaves and two tablespoons of coconut oil. Switch off the flame before adding half a cup of curd. Do not boil after adding the curd. Amma always adds a few fresh curry leaves at the end.`;

function demoSegments(transcript) {
  const sentences = transcript.match(/[^.!?]+[.!?]?/g) ?? [transcript];
  return sentences.filter(Boolean).map((text, index) => ({
    text: text.trim(),
    startMs: index * 6200,
    endMs: (index + 1) * 6200 - 300,
    confidence: 0.94,
  }));
}

function runPythonWhisper({ audioPath, language, capture, config }) {
  return new Promise((resolve, reject) => {
    const script = path.resolve(here, '../python/whisper_worker.py');
    const args = [
      script,
      '--audio', audioPath,
      '--model', config.whisperModel,
      '--device', config.whisperDevice,
      '--compute-type', config.whisperComputeType,
      '--beam-size', String(config.whisperBeamSize),
    ];
    if (language && language !== 'auto') args.push('--language', language);
    if (capture?.titleHint || capture?.speakerName) {
      args.push(
        '--initial-prompt',
        [capture.titleHint, capture.speakerName].filter(Boolean).join('. '),
      );
    }
    const child = spawn(process.env.ANVAYA_PYTHON ?? 'python3', args, {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(stderr.trim() || `Whisper worker exited with code ${code}`));
        return;
      }
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error('Whisper worker returned invalid JSON'));
      }
    });
  });
}

function runCommand(command, args, errorPrefix) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (error) => {
      if (error.code === 'ENOENT') {
        reject(new Error(`${errorPrefix}: ${command} was not found`));
      } else {
        reject(error);
      }
    });
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${errorPrefix}: ${stderr.trim() || `exit code ${code}`}`));
    });
  });
}

async function prepareAudio({ sourcePath, outputPath, config }) {
  await runCommand(
    config.ffmpegPath,
    [
      '-hide_banner',
      '-loglevel', 'error',
      '-y',
      '-i', sourcePath,
      '-vn',
      '-ac', '1',
      '-ar', '16000',
      '-c:a', 'pcm_s16le',
      outputPath,
    ],
    'Audio preparation failed',
  );
  return outputPath;
}

function findSegmentRange(segments, words) {
  const lowered = words.map((word) => word.toLowerCase());
  const segment = segments.find((item) => lowered.some((word) => item.text.toLowerCase().includes(word)));
  return segment
    ? { sourceStartMs: segment.startMs, sourceEndMs: segment.endMs }
    : { sourceStartMs: null, sourceEndMs: null };
}

function ruleBasedRecipe({ transcript, segments, capture, config }) {
  const text = transcript.toLowerCase();
  const ingredientDefinitions = [
    { terms: ['mixed vegetables'], name: 'Mixed vegetables', quantity: 1, unit: 'cup', preparation: 'Cut into long pieces' },
    { terms: ['coconut'], name: 'Fresh coconut', quantity: 0.5, unit: 'coconut', preparation: 'Grated and ground' },
    { terms: ['green chill'], name: 'Green chillies', quantity: 4, unit: null, preparation: null },
    { terms: ['cumin'], name: 'Cumin', quantity: 1, unit: 'teaspoon', preparation: null },
    { terms: ['turmeric'], name: 'Turmeric', quantity: null, unit: null, preparation: null },
    { terms: ['salt'], name: 'Salt', quantity: null, unit: null, preparation: null },
    { terms: ['curry leaves'], name: 'Curry leaves', quantity: null, unit: null, preparation: 'Fresh' },
    { terms: ['coconut oil'], name: 'Coconut oil', quantity: 2, unit: 'tablespoons', preparation: null },
    { terms: ['curd'], name: 'Curd', quantity: 0.5, unit: 'cup', preparation: null },
  ];

  const ingredients = ingredientDefinitions
    .filter((item) => item.terms.some((term) => text.includes(term)))
    .map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      preparation: item.preparation,
      needsConfirmation: item.quantity === null,
      ...findSegmentRange(segments, item.terms),
    }));

  const steps = segments.slice(0, 8).map((segment, index) => ({
    order: index + 1,
    instruction: segment.text,
    needsConfirmation: false,
    sourceStartMs: segment.startMs,
    sourceEndMs: segment.endMs,
  }));

  const isAvial = text.includes('coconut') && text.includes('vegetable');
  return {
    category: capture.category,
    title: capture.titleHint || (isAvial ? `${capture.speakerName}'s Avial` : `A recipe from ${capture.speakerName}`),
    originalLanguage: capture.language,
    speakerName: capture.speakerName,
    transcript,
    summary: isAvial
      ? 'A family avial recipe finished with coconut oil, curry leaves and curd.'
      : `A family recipe recorded in ${capture.speakerName}'s own voice.`,
    region: isAvial ? 'Kerala' : null,
    occasion: null,
    ingredients,
    steps,
    familyNotes: text.includes('do not boil')
      ? ['Do not boil the avial after adding curd.']
      : [],
    sourceSegments: segments,
    needsReview: ingredients
      .filter((ingredient) => ingredient.needsConfirmation)
      .map((ingredient) => ({
        field: `ingredient:${ingredient.name}:quantity`,
        reason: 'The speaker did not provide a precise quantity.',
      })),
    processor: {
      transcriber: config.transcriber,
      structurer: config.structurer,
      schemaVersion: '1.0.0',
    },
  };
}

async function structureWithOllama({ transcript, segments, capture, config }) {
  const response = await fetch(`${config.ollamaUrl.replace(/\/$/, '')}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: config.ollamaModel,
      stream: false,
      format: 'json',
      messages: [
        {
          role: 'system',
          content: `You structure private family knowledge. Return JSON only. Never invent missing quantities, ingredients, names, occasions, or steps. Use null and add a needsReview item when the source is ambiguous. Category: ${capture.category}. Speaker: ${capture.speakerName}. Language: ${capture.language}.`,
        },
        {
          role: 'user',
          content: JSON.stringify({ transcript, sourceSegments: segments }),
        },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Ollama returned HTTP ${response.status}`);
  const payload = await response.json();
  const structured = JSON.parse(payload.message?.content ?? '{}');
  return {
    ...structured,
    category: capture.category,
    originalLanguage: capture.language,
    speakerName: capture.speakerName,
    transcript,
    sourceSegments: segments,
    needsReview: Array.isArray(structured.needsReview) ? structured.needsReview : [],
    processor: {
      transcriber: config.transcriber,
      structurer: config.structurer,
      schemaVersion: '1.0.0',
    },
  };
}

function validateStructured(record) {
  const requiredStrings = ['category', 'title', 'originalLanguage', 'speakerName', 'transcript'];
  for (const key of requiredStrings) {
    if (typeof record[key] !== 'string' || record[key].trim() === '') {
      throw new Error(`Structured record is missing ${key}`);
    }
  }
  if (!Array.isArray(record.sourceSegments) || !Array.isArray(record.needsReview)) {
    throw new Error('Structured record is missing sourceSegments or needsReview');
  }
  if (record.category === 'recipe') {
    if (!Array.isArray(record.ingredients) || !Array.isArray(record.steps)) {
      throw new Error('Recipe structure is missing ingredients or steps');
    }
  }
  return record;
}

export function createProcessor({ database, objectStore, config }) {
  const running = new Set();

  async function transcribe(job, capture) {
    database.updateCaptureStatus(capture.id, 'processing');
    const sourcePath = objectStore.absolutePath(capture.audioKey);
    let transcription;

    if (job.input.transcriptHint) {
      const text = String(job.input.transcriptHint);
      database.updateJob(job.id, { status: 'processing', stage: 'transcribing', progress: 35, error: null });
      transcription = {
        transcript: text,
        detectedLanguage: capture.language === 'auto' ? 'en' : capture.language,
        languageProbability: 1,
        segments: demoSegments(text),
        provider: 'provided',
        model: 'test-fixture',
      };
    } else if (config.transcriber === 'whisper') {
      database.updateJob(job.id, { status: 'processing', stage: 'normalizing_audio', progress: 12, error: null });
      const normalizedPath = objectStore.normalizedAudioPath(capture.id);
      await prepareAudio({ sourcePath, outputPath: normalizedPath, config });
      database.updateJob(job.id, { stage: 'transcribing', progress: 38 });
      transcription = await runPythonWhisper({
        audioPath: normalizedPath,
        language: capture.language,
        capture,
        config,
      });
      transcription.provider = 'faster-whisper';
      transcription.model = config.whisperModel;
    } else {
      database.updateJob(job.id, { status: 'processing', stage: 'transcribing', progress: 35, error: null });
      transcription = {
        transcript: DEMO_TRANSCRIPT,
        detectedLanguage: 'en',
        languageProbability: 1,
        segments: demoSegments(DEMO_TRANSCRIPT),
        provider: 'demo',
        model: 'deterministic-avial',
      };
    }

    if (!transcription.transcript?.trim()) {
      throw new Error('No speech was detected in this recording');
    }

    database.updateJob(job.id, { stage: 'saving_transcript', progress: 82 });
    const transcript = database.createTranscript({
      id: randomUUID(),
      familyId: capture.familyId,
      captureId: capture.id,
      text: transcription.transcript.trim(),
      detectedLanguage: transcription.detectedLanguage || capture.language || 'unknown',
      languageProbability: transcription.languageProbability ?? null,
      segments: transcription.segments ?? [],
      provider: transcription.provider,
      model: transcription.model,
    });
    database.updateCaptureStatus(capture.id, 'transcript_review');
    database.updateJob(job.id, {
      status: 'completed',
      stage: 'transcript_review',
      progress: 100,
      transcriptId: transcript.id,
    });
  }

  async function structure(job, capture) {
    const transcript = database.getTranscript(job.input.transcriptId);
    if (!transcript) throw new Error('Approved transcript is not available');
    if (!transcript.approved) throw new Error('Transcript must be approved before structuring');

    database.updateCaptureStatus(capture.id, 'structuring');
    database.updateJob(job.id, { status: 'processing', stage: 'structuring', progress: 35, error: null });
    const captureContext = {
      ...capture,
      language: capture.language === 'auto' ? transcript.detectedLanguage : capture.language,
    };
    const input = {
      transcript: transcript.text,
      segments: transcript.segments,
      capture: captureContext,
      config,
    };
    const structured = config.structurer === 'ollama'
      ? await structureWithOllama(input)
      : ruleBasedRecipe(input);

    database.updateJob(job.id, { stage: 'validating_structure', progress: 78 });
    validateStructured(structured);

    const record = database.createKnowledge({
      id: randomUUID(),
      familyId: capture.familyId,
      captureId: capture.id,
      category: capture.category,
      title: structured.title,
      speakerName: capture.speakerName,
      language: captureContext.language,
      transcript: transcript.text,
      structured,
    });
    database.updateCaptureStatus(capture.id, 'knowledge_review');
    database.updateJob(job.id, {
      status: 'completed',
      stage: 'knowledge_review',
      progress: 100,
      transcriptId: transcript.id,
      knowledgeId: record.id,
    });
  }

  async function run(jobId) {
    if (running.has(jobId)) return;
    running.add(jobId);
    const job = database.getJob(jobId);
    const capture = job && database.getCapture(job.captureId);
    try {
      if (!job || !capture?.audioKey) throw new Error('Capture audio is not available');
      if (job.kind === 'structure') await structure(job, capture);
      else await transcribe(job, capture);
    } catch (error) {
      if (capture) database.updateCaptureStatus(capture.id, 'failed');
      database.updateJob(jobId, {
        status: 'failed',
        stage: 'failed',
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      running.delete(jobId);
    }
  }

  function enqueue(jobId) {
    setImmediate(() => run(jobId));
  }

  return { enqueue, run };
}
