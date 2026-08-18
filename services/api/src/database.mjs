import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

function now() {
  return new Date().toISOString();
}

function parseJson(value, fallback = null) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function mapCapture(row) {
  if (!row) return null;
  return {
    id: row.id,
    familyId: row.family_id,
    category: row.category,
    speakerName: row.speaker_name,
    language: row.language,
    titleHint: row.title_hint,
    status: row.status,
    audioKey: row.audio_key,
    mimeType: row.mime_type,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapJob(row) {
  if (!row) return null;
  return {
    id: row.id,
    captureId: row.capture_id,
    kind: row.kind,
    status: row.status,
    stage: row.stage,
    progress: row.progress,
    error: row.error,
    knowledgeId: row.knowledge_id,
    transcriptId: row.transcript_id,
    input: parseJson(row.input_json, {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTranscript(row) {
  if (!row) return null;
  return {
    id: row.id,
    familyId: row.family_id,
    captureId: row.capture_id,
    text: row.text,
    detectedLanguage: row.detected_language,
    languageProbability: row.language_probability,
    segments: parseJson(row.segments_json, []),
    provider: row.provider,
    model: row.model,
    status: row.status,
    approved: Boolean(row.approved),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapKnowledge(row) {
  if (!row) return null;
  return {
    id: row.id,
    familyId: row.family_id,
    captureId: row.capture_id,
    category: row.category,
    title: row.title,
    speakerName: row.speaker_name,
    language: row.language,
    transcript: row.transcript,
    structured: parseJson(row.structured_json, {}),
    status: row.status,
    approved: Boolean(row.approved),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class AnvayaDatabase {
  constructor(databasePath) {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    this.db = new DatabaseSync(databasePath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.migrate();
  }

  migrate() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS captures (
        id TEXT PRIMARY KEY,
        family_id TEXT NOT NULL,
        category TEXT NOT NULL,
        speaker_name TEXT NOT NULL,
        language TEXT NOT NULL,
        title_hint TEXT,
        status TEXT NOT NULL,
        audio_key TEXT,
        mime_type TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY,
        capture_id TEXT NOT NULL REFERENCES captures(id),
        kind TEXT NOT NULL DEFAULT 'transcribe',
        status TEXT NOT NULL,
        stage TEXT NOT NULL,
        progress INTEGER NOT NULL DEFAULT 0,
        error TEXT,
        knowledge_id TEXT,
        transcript_id TEXT,
        input_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS transcripts (
        id TEXT PRIMARY KEY,
        family_id TEXT NOT NULL,
        capture_id TEXT NOT NULL REFERENCES captures(id),
        text TEXT NOT NULL,
        detected_language TEXT NOT NULL,
        language_probability REAL,
        segments_json TEXT NOT NULL,
        provider TEXT NOT NULL,
        model TEXT NOT NULL,
        status TEXT NOT NULL,
        approved INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS knowledge_records (
        id TEXT PRIMARY KEY,
        family_id TEXT NOT NULL,
        capture_id TEXT NOT NULL REFERENCES captures(id),
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        speaker_name TEXT NOT NULL,
        language TEXT NOT NULL,
        transcript TEXT NOT NULL,
        structured_json TEXT NOT NULL,
        status TEXT NOT NULL,
        approved INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_captures_family ON captures(family_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_jobs_capture ON jobs(capture_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_transcripts_capture ON transcripts(capture_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_knowledge_family ON knowledge_records(family_id, created_at);
    `);

    this.ensureColumn('jobs', 'kind', "TEXT NOT NULL DEFAULT 'transcribe'");
    this.ensureColumn('jobs', 'transcript_id', 'TEXT');
  }

  ensureColumn(table, column, definition) {
    const columns = this.db.prepare(`PRAGMA table_info(${table})`).all();
    if (!columns.some((item) => item.name === column)) {
      this.db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
  }

  createCapture(capture) {
    const timestamp = now();
    this.db.prepare(`
      INSERT INTO captures (
        id, family_id, category, speaker_name, language, title_hint,
        status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'awaiting_audio', ?, ?)
    `).run(
      capture.id,
      capture.familyId,
      capture.category,
      capture.speakerName,
      capture.language,
      capture.titleHint ?? null,
      timestamp,
      timestamp,
    );
    return this.getCapture(capture.id);
  }

  getCapture(id) {
    return mapCapture(this.db.prepare('SELECT * FROM captures WHERE id = ?').get(id));
  }

  attachAudio(id, { audioKey, mimeType }) {
    this.db.prepare(`
      UPDATE captures
      SET audio_key = ?, mime_type = ?, status = 'uploaded', updated_at = ?
      WHERE id = ?
    `).run(audioKey, mimeType, now(), id);
    return this.getCapture(id);
  }

  updateCaptureStatus(id, status) {
    this.db.prepare('UPDATE captures SET status = ?, updated_at = ? WHERE id = ?')
      .run(status, now(), id);
  }

  createJob(job) {
    const timestamp = now();
    this.db.prepare(`
      INSERT INTO jobs (
        id, capture_id, kind, status, stage, progress, input_json, created_at, updated_at
      ) VALUES (?, ?, ?, 'queued', 'queued', 0, ?, ?, ?)
    `).run(
      job.id,
      job.captureId,
      job.kind ?? 'transcribe',
      JSON.stringify(job.input ?? {}),
      timestamp,
      timestamp,
    );
    return this.getJob(job.id);
  }

  getJob(id) {
    return mapJob(this.db.prepare('SELECT * FROM jobs WHERE id = ?').get(id));
  }

  updateJob(id, patch) {
    const current = this.getJob(id);
    if (!current) return null;
    const next = {
      status: patch.status ?? current.status,
      stage: patch.stage ?? current.stage,
      progress: patch.progress ?? current.progress,
      error: patch.error === undefined ? current.error : patch.error,
      knowledgeId: patch.knowledgeId ?? current.knowledgeId,
      transcriptId: patch.transcriptId ?? current.transcriptId,
    };
    this.db.prepare(`
      UPDATE jobs
      SET status = ?, stage = ?, progress = ?, error = ?, knowledge_id = ?, transcript_id = ?, updated_at = ?
      WHERE id = ?
    `).run(
      next.status,
      next.stage,
      next.progress,
      next.error,
      next.knowledgeId,
      next.transcriptId,
      now(),
      id,
    );
    return this.getJob(id);
  }

  createTranscript(transcript) {
    const timestamp = now();
    this.db.prepare(`
      INSERT INTO transcripts (
        id, family_id, capture_id, text, detected_language, language_probability,
        segments_json, provider, model, status, approved, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_review', 0, ?, ?)
    `).run(
      transcript.id,
      transcript.familyId,
      transcript.captureId,
      transcript.text,
      transcript.detectedLanguage,
      transcript.languageProbability ?? null,
      JSON.stringify(transcript.segments ?? []),
      transcript.provider,
      transcript.model,
      timestamp,
      timestamp,
    );
    return this.getTranscript(transcript.id);
  }

  getTranscript(id) {
    return mapTranscript(this.db.prepare('SELECT * FROM transcripts WHERE id = ?').get(id));
  }

  updateTranscriptText(id, text) {
    this.db.prepare(`
      UPDATE transcripts
      SET text = ?, status = 'pending_review', approved = 0, updated_at = ?
      WHERE id = ?
    `).run(text, now(), id);
    return this.getTranscript(id);
  }

  approveTranscript(id) {
    this.db.prepare(`
      UPDATE transcripts
      SET status = 'approved', approved = 1, updated_at = ?
      WHERE id = ?
    `).run(now(), id);
    return this.getTranscript(id);
  }

  createKnowledge(record) {
    const timestamp = now();
    this.db.prepare(`
      INSERT INTO knowledge_records (
        id, family_id, capture_id, category, title, speaker_name, language,
        transcript, structured_json, status, approved, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_review', 0, ?, ?)
    `).run(
      record.id,
      record.familyId,
      record.captureId,
      record.category,
      record.title,
      record.speakerName,
      record.language,
      record.transcript,
      JSON.stringify(record.structured),
      timestamp,
      timestamp,
    );
    return this.getKnowledge(record.id);
  }

  getKnowledge(id) {
    return mapKnowledge(this.db.prepare('SELECT * FROM knowledge_records WHERE id = ?').get(id));
  }

  approveKnowledge(id) {
    this.db.prepare(`
      UPDATE knowledge_records
      SET approved = 1, status = 'ready', updated_at = ?
      WHERE id = ?
    `).run(now(), id);
    return this.getKnowledge(id);
  }

  searchKnowledge({ familyId, query = '' }) {
    const term = `%${query.toLowerCase()}%`;
    const rows = this.db.prepare(`
      SELECT * FROM knowledge_records
      WHERE family_id = ?
        AND (
          ? = '%%'
          OR lower(title) LIKE ?
          OR lower(transcript) LIKE ?
          OR lower(speaker_name) LIKE ?
          OR lower(category) LIKE ?
        )
      ORDER BY created_at DESC
      LIMIT 50
    `).all(familyId, term, term, term, term, term);
    return rows.map(mapKnowledge);
  }

  close() {
    this.db.close();
  }
}
