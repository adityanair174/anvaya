const app = document.querySelector('#app');
const toastElement = document.querySelector('#toast');

const state = {
  tab: 'capture',
  phase: 'capture',
  health: null,
  recorder: null,
  stream: null,
  chunks: [],
  audioBlob: null,
  audioUrl: null,
  elapsed: 0,
  timer: null,
  capture: null,
  job: null,
  transcript: null,
  record: null,
  library: [],
  search: '',
};

const api = async (path, options = {}) => {
  const response = await fetch(path, options);
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : null;
  if (!response.ok) throw new Error(payload?.error || `Request failed with HTTP ${response.status}`);
  return payload;
};

function toast(message) {
  toastElement.textContent = message;
  toastElement.classList.add('show');
  window.setTimeout(() => toastElement.classList.remove('show'), 2200);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function processingLabel(stage) {
  return {
    queued: 'Waiting for the processor',
    normalizing_audio: 'Preparing the phone recording',
    transcribing: 'Listening to the original voice',
    saving_transcript: 'Preserving the timestamped transcript',
    transcript_review: 'Transcript ready for family review',
    structuring: 'Organising the family recipe',
    validating_structure: 'Checking every extracted field',
    knowledge_review: 'Recipe ready for your review',
    failed: 'Processing could not finish',
  }[stage] ?? 'Preparing the family record';
}

function masthead() {
  const mode = state.health?.processing;
  return `
    <header class="masthead">
      <div class="wordmark">Anvaya<small>Voice knowledge POC</small></div>
      <div class="mode-chip">${mode ? `${escapeHtml(mode.transcriber)}${mode.transcriber === 'whisper' ? ` ${escapeHtml(mode.whisperModel)}` : ''} · ${escapeHtml(mode.structurer)} structure` : 'Connecting to processor…'}</div>
    </header>
  `;
}

function stepBar(active) {
  const names = ['capture', 'transcript', 'recipe', 'library'];
  const index = names.indexOf(active);
  return `<div class="steps" aria-label="POC progress">${names.map((name, i) => `<span class="step ${i < index ? 'done' : ''} ${i === index ? 'current' : ''}" title="${name}"></span>`).join('')}</div>`;
}

function dock() {
  return `
    <nav class="dock" aria-label="Primary navigation">
      <button data-tab="capture" class="${state.tab === 'capture' ? 'active' : ''}">Capture a voice</button>
      <button data-tab="library" class="${state.tab === 'library' ? 'active' : ''}">Family library</button>
    </nav>
  `;
}

function captureView() {
  const isRecording = state.recorder?.state === 'recording';
  return `
    ${masthead()}
    <section class="hero">
      <p class="eyebrow">Pillar 1 · Capturing</p>
      <h1>Keep the voice.<br />Organise the wisdom.</h1>
      <p>Record a recipe in the way your family actually explains it. The untouched audio remains the source of truth.</p>
    </section>
    ${stepBar('capture')}
    <section class="card capture-card">
      <div class="field-row">
        <div class="field">
          <label for="speaker">Who is speaking?</label>
          <input id="speaker" class="input" value="Lakshmi Amma" autocomplete="off" />
        </div>
        <div class="field">
          <label for="language">Language</label>
          <select id="language" class="input">
            <option value="auto">Detect automatically</option>
            <option value="ml">Malayalam</option>
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="te">Telugu</option>
            <option value="ta">Tamil</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label for="titleHint">What are you recording?</label>
        <input id="titleHint" class="input" value="Amma's Avial" placeholder="e.g. Amma's avial" autocomplete="off" />
      </div>
      <div class="recorder">
        <button id="recordButton" class="record-button ${isRecording ? 'recording' : ''}" aria-label="${isRecording ? 'Stop recording' : 'Start recording'}">
          <span class="record-mark"></span>
        </button>
        <div class="timer">${formatTime(state.elapsed)}</div>
        <p class="recorder-hint">${isRecording ? 'Listening… tap when the story is complete.' : state.audioBlob ? 'Voice note captured. Listen once or send it for processing.' : 'Tap to begin. Speak naturally, in any pace.'}</p>
        ${state.audioUrl ? `<audio class="audio-preview" controls src="${state.audioUrl}"></audio>` : ''}
      </div>
      <button id="processButton" class="button" ${state.audioBlob || state.phase === 'uploading' ? '' : 'disabled'}>
        ${state.phase === 'uploading' ? 'Uploading original voice…' : 'Process this voice note'}
      </button>
      ${state.audioBlob ? '<button id="discardButton" class="button secondary">Record again</button>' : ''}
    </section>
  `;
}

function processingView() {
  const job = state.job ?? { stage: 'queued', progress: 0 };
  const structuring = job.kind === 'structure';
  return `
    ${masthead()}
    <section class="hero">
      <p class="eyebrow">Pillar 2 · ${structuring ? 'Structuring' : 'Transcribing'}</p>
      <h1>${structuring ? 'Turning approved words<br />into family knowledge.' : 'Listening carefully,<br />before organising.'}</h1>
      <p>${structuring ? 'Only the family-approved transcript is used for recipe extraction.' : 'The original audio stays preserved while Whisper prepares a timestamped transcript.'}</p>
    </section>
    ${stepBar(structuring ? 'recipe' : 'transcript')}
    <section class="card processing-card">
      <div class="processing-orb"><span>${job.progress}%</span></div>
      <h2>${escapeHtml(processingLabel(job.stage))}</h2>
      <p class="supporting">You can safely leave this screen in a production build. The job state is stored independently.</p>
      <div class="progress-track"><div class="progress-fill" style="width:${Number(job.progress) || 0}%"></div></div>
      <p class="eyebrow" style="margin-top:10px">${escapeHtml(job.stage)}</p>
      ${job.status === 'failed' ? `<div class="review-warning">${escapeHtml(job.error)}</div><button id="startOverButton" class="button secondary">Start over</button>` : ''}
    </section>
  `;
}

function transcriptView() {
  const transcript = state.transcript;
  const confidence = transcript.languageProbability == null
    ? 'Not reported'
    : `${Math.round(transcript.languageProbability * 100)}% language confidence`;
  return `
    ${masthead()}
    <section class="hero">
      <p class="eyebrow">Human checkpoint · Transcript</p>
      <h1>Check what<br />Anvaya heard.</h1>
      <p>Correct names, regional ingredients or quantities before the recipe is organised. Your edit becomes the approved source text.</p>
    </section>
    ${stepBar('transcript')}
    <section class="card transcript-card">
      <div class="transcript-meta">
        <span>${escapeHtml(transcript.provider)} · ${escapeHtml(transcript.model)}</span>
        <span>${escapeHtml(transcript.detectedLanguage)} · ${escapeHtml(confidence)}</span>
      </div>
      <audio class="source-player" controls src="/api/media/${encodeURIComponent(transcript.captureId)}"></audio>
      <label class="transcript-label" for="transcriptText">Transcript</label>
      <textarea id="transcriptText" class="transcript-editor" spellcheck="true">${escapeHtml(transcript.text)}</textarea>
      <p class="supporting">Tip: preserve the speaker’s natural phrasing. Correct recognition mistakes; do not rewrite their story.</p>
      <button id="approveTranscriptButton" class="button dark">Approve transcript and organise recipe</button>
      <button id="startOverButton" class="button secondary">Keep pending and capture another</button>
    </section>
  `;
}

function ingredientRows(record) {
  const items = record.structured.ingredients ?? [];
  if (!items.length) return '<div class="empty">No ingredients were confidently extracted.</div>';
  return items.map((item, index) => {
    const quantity = item.quantity === null ? 'Confirm amount' : [item.quantity, item.unit].filter(Boolean).join(' ');
    return `
      <div class="row">
        <span class="number">${index + 1}</span>
        <span><b>${escapeHtml(item.name)}</b><small>${escapeHtml(item.preparation || (item.needsConfirmation ? 'Needs family confirmation' : 'From the voice note'))}</small></span>
        <span class="quantity">${escapeHtml(quantity)}</span>
      </div>
    `;
  }).join('');
}

function stepRows(record) {
  const steps = record.structured.steps ?? [];
  return steps.map((step) => `
    <div class="row">
      <span class="number">${step.order}</span>
      <span><b>${escapeHtml(step.instruction)}</b><small>Source audio ${Math.floor((step.sourceStartMs ?? 0) / 1000)}s–${Math.floor((step.sourceEndMs ?? 0) / 1000)}s</small></span>
      <span></span>
    </div>
  `).join('');
}

function reviewView() {
  const record = state.record;
  const warnings = record.structured.needsReview ?? [];
  return `
    ${masthead()}
    <section class="hero">
      <p class="eyebrow">Pillar 3 · Review and storage</p>
      <h1>AI proposes.<br />Family confirms.</h1>
      <p>No missing quantity is silently invented. The reviewed record is stored alongside the original voice.</p>
    </section>
    ${stepBar('recipe')}
    <section class="card review-hero">
      <p class="eyebrow">${escapeHtml(record.category)} · From ${escapeHtml(record.speakerName)}</p>
      <h2>${escapeHtml(record.title)}</h2>
      <p>${escapeHtml(record.structured.summary)}</p>
      <audio class="source-player" controls src="/api/media/${encodeURIComponent(record.captureId)}"></audio>
    </section>
    <div class="section-title"><h3>Ingredients</h3><span>${record.structured.ingredients?.length ?? 0} detected</span></div>
    <section class="card list-card">${ingredientRows(record)}</section>
    <div class="section-title"><h3>Family method</h3><span>linked to timestamps</span></div>
    <section class="card list-card">${stepRows(record)}</section>
    ${warnings.length ? `<div class="review-warning"><b>${warnings.length} item${warnings.length === 1 ? '' : 's'} need family confirmation.</b><br>${warnings.map((item) => escapeHtml(item.reason)).join('<br>')}</div>` : ''}
    <button id="approveButton" class="button dark">Approve for the family library</button>
    <button id="startOverButton" class="button secondary">Keep pending and capture another</button>
  `;
}

function libraryView() {
  return `
    ${masthead()}
    <section class="hero">
      <p class="eyebrow">Pillar 4 · Retrieval</p>
      <h1>Find the person,<br />not just the answer.</h1>
      <p>Every result stays connected to the family member and original recording it came from.</p>
    </section>
    ${stepBar('library')}
    <div class="library-tools"><input id="searchInput" class="input" value="${escapeHtml(state.search)}" placeholder="Search recipes, voices, ingredients…" /></div>
    <section id="libraryList">
      ${state.library.length ? state.library.map((record) => `
        <button class="card entry-card" data-record-id="${record.id}">
          <span class="entry-icon">${escapeHtml(record.category[0]?.toUpperCase() || 'K')}</span>
          <span><b>${escapeHtml(record.title)}</b><small>From ${escapeHtml(record.speakerName)} · ${escapeHtml(record.language)}</small><span class="status">${record.approved ? 'Family approved' : 'Needs review'}</span></span>
          <span>›</span>
        </button>
      `).join('') : '<div class="card empty">No family knowledge matches this search yet. Capture the first voice note.</div>'}
    </section>
  `;
}

function render() {
  if (state.tab === 'library') app.innerHTML = libraryView() + dock();
  else if (state.phase === 'processing' || state.phase === 'uploading') app.innerHTML = processingView() + dock();
  else if (state.phase === 'transcript-review' && state.transcript) app.innerHTML = transcriptView() + dock();
  else if (state.phase === 'review' && state.record) app.innerHTML = reviewView() + dock();
  else app.innerHTML = captureView() + dock();
  bindEvents();
}

function bindEvents() {
  document.querySelectorAll('[data-tab]').forEach((button) => button.addEventListener('click', async () => {
    state.tab = button.dataset.tab;
    if (state.tab === 'library') await loadLibrary();
    render();
  }));
  document.querySelector('#recordButton')?.addEventListener('click', toggleRecording);
  document.querySelector('#processButton')?.addEventListener('click', processRecording);
  document.querySelector('#discardButton')?.addEventListener('click', resetCapture);
  document.querySelector('#approveButton')?.addEventListener('click', approveRecord);
  document.querySelector('#approveTranscriptButton')?.addEventListener('click', approveTranscript);
  document.querySelectorAll('#startOverButton').forEach((button) => button.addEventListener('click', resetCapture));
  const search = document.querySelector('#searchInput');
  search?.addEventListener('input', () => {
    state.search = search.value;
    window.clearTimeout(search._timer);
    search._timer = window.setTimeout(async () => {
      await loadLibrary();
      render();
      document.querySelector('#searchInput')?.focus();
    }, 250);
  });
  document.querySelectorAll('[data-record-id]').forEach((button) => button.addEventListener('click', async () => {
    const payload = await api(`/api/knowledge/${button.dataset.recordId}`);
    state.record = payload.record;
    state.phase = 'review';
    state.tab = 'capture';
    render();
  }));
}

function supportedMimeType() {
  const options = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
  return options.find((type) => window.MediaRecorder?.isTypeSupported?.(type)) || '';
}

async function toggleRecording() {
  if (state.recorder?.state === 'recording') {
    state.recorder.stop();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    toast('This browser does not expose voice recording. Try Safari or Chrome over HTTPS.');
    return;
  }
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.chunks = [];
    const mimeType = supportedMimeType();
    state.recorder = new MediaRecorder(state.stream, mimeType ? { mimeType } : undefined);
    state.recorder.addEventListener('dataavailable', (event) => {
      if (event.data.size) state.chunks.push(event.data);
    });
    state.recorder.addEventListener('stop', () => {
      window.clearInterval(state.timer);
      state.stream?.getTracks().forEach((track) => track.stop());
      const type = state.recorder.mimeType || state.chunks[0]?.type || 'audio/webm';
      state.audioBlob = new Blob(state.chunks, { type });
      if (state.audioUrl) URL.revokeObjectURL(state.audioUrl);
      state.audioUrl = URL.createObjectURL(state.audioBlob);
      render();
    });
    state.elapsed = 0;
    state.recorder.start(500);
    state.timer = window.setInterval(() => {
      state.elapsed += 1;
      const timer = document.querySelector('.timer');
      if (timer) timer.textContent = formatTime(state.elapsed);
    }, 1000);
    render();
  } catch (error) {
    toast(error.name === 'NotAllowedError' ? 'Microphone permission is needed to preserve a voice.' : error.message);
  }
}

async function processRecording() {
  if (!state.audioBlob || state.phase === 'uploading') return;
  const speakerName = document.querySelector('#speaker')?.value.trim();
  const language = document.querySelector('#language')?.value || 'auto';
  const titleHint = document.querySelector('#titleHint')?.value.trim();
  if (!speakerName) {
    toast('Add the speaker’s name first.');
    return;
  }
  state.phase = 'uploading';
  state.job = { kind: 'transcribe', stage: 'queued', progress: 5 };
  render();
  try {
    const created = await api('/api/captures', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ category: 'recipe', speakerName, language, titleHint }),
    });
    state.capture = created.capture;
    await api(created.upload.url, {
      method: created.upload.method,
      headers: { 'content-type': state.audioBlob.type || 'audio/webm' },
      body: state.audioBlob,
    });
    const started = await api(`/api/captures/${state.capture.id}/process`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    });
    state.job = started.job;
    state.phase = 'processing';
    render();
    await pollJob();
  } catch (error) {
    state.phase = 'capture';
    render();
    toast(error.message);
  }
}

async function pollJob() {
  while (state.job && !['completed', 'failed'].includes(state.job.status)) {
    await new Promise((resolve) => window.setTimeout(resolve, 600));
    const payload = await api(`/api/jobs/${state.job.id}`);
    state.job = payload.job;
    render();
  }
  if (state.job?.status === 'completed') {
    if (state.job.kind === 'structure') {
      const payload = await api(`/api/knowledge/${state.job.knowledgeId}`);
      state.record = payload.record;
      state.phase = 'review';
    } else {
      const payload = await api(`/api/transcripts/${state.job.transcriptId}`);
      state.transcript = payload.transcript;
      state.phase = 'transcript-review';
    }
    render();
  }
}

async function approveTranscript() {
  const text = document.querySelector('#transcriptText')?.value.trim();
  if (!text) {
    toast('The transcript cannot be empty.');
    return;
  }
  try {
    const updated = await api(`/api/transcripts/${state.transcript.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    state.transcript = updated.transcript;
    const started = await api(`/api/transcripts/${state.transcript.id}/approve`, { method: 'POST' });
    state.transcript = started.transcript;
    state.job = started.job;
    state.phase = 'processing';
    render();
    await pollJob();
  } catch (error) {
    toast(error.message);
  }
}

async function approveRecord() {
  const payload = await api(`/api/knowledge/${state.record.id}/approve`, { method: 'POST' });
  state.record = payload.record;
  toast('Family-approved and ready to retrieve.');
  state.tab = 'library';
  await loadLibrary();
  render();
}

async function loadLibrary() {
  try {
    const payload = await api(`/api/knowledge?q=${encodeURIComponent(state.search)}`);
    state.library = payload.records;
  } catch (error) {
    toast(error.message);
  }
}

function resetCapture() {
  if (state.recorder?.state === 'recording') state.recorder.stop();
  window.clearInterval(state.timer);
  state.stream?.getTracks().forEach((track) => track.stop());
  if (state.audioUrl) URL.revokeObjectURL(state.audioUrl);
  Object.assign(state, {
    tab: 'capture',
    phase: 'capture',
    recorder: null,
    stream: null,
    chunks: [],
    audioBlob: null,
    audioUrl: null,
    elapsed: 0,
    timer: null,
    capture: null,
    job: null,
    transcript: null,
    record: null,
  });
  render();
}

async function boot() {
  render();
  try {
    state.health = await api('/api/health');
    await loadLibrary();
    render();
  } catch (error) {
    toast(`POC API is unavailable: ${error.message}`);
  }
}

boot();
