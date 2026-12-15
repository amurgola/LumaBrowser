const crypto = require('crypto');
const SectionSplitter = require('./SectionSplitter');
const SectionPass = require('./SectionPass');
const BiographyPass = require('./BiographyPass');
const DigestPass = require('./DigestPass');
const EntityMerger = require('./EntityMerger');
const DocumentKinds = require('./DocumentKinds');
const WritingCall = require('./WritingCall');

const DELAY_MS = 4000;
const STATE = { IDLE: 'idle', WAITING: 'waiting', READING: 'reading', FAILED: 'failed' };

class WritingIndexer {
  static STATE = STATE;
  static DELAY_MS = DELAY_MS;

  constructor({ chat, repository, documents, delayMs = DELAY_MS, setTimer = setTimeout, clearTimer = clearTimeout }) {
    this._chat = chat;
    this._repository = repository;
    this._documents = documents;
    this._delayMs = delayMs;
    this._setTimer = setTimer;
    this._clearTimer = clearTimer;
    this._status = new Map();
    this._timers = new Map();
    this._queue = [];
    this._running = null;
    this._again = new Set();
  }

  schedule(documentId) {
    this._clearTimer(this._timers.get(documentId));
    if (!this._isBusy(documentId)) this._setStatus(documentId, { state: STATE.WAITING, error: '' });
    this._timers.set(documentId, this._setTimer(() => this._enqueue(documentId), this._delayMs));
  }

  restart(documentId) {
    this._repository.forget(documentId);
    this.schedule(documentId);
  }

  forget(documentId) {
    this._clearTimer(this._timers.get(documentId));
    this._timers.delete(documentId);
    this._queue = this._queue.filter((id) => id !== documentId);
    if (this._running && this._running.documentId === documentId) this._running.abort.abort();
    this._status.delete(documentId);
    this._repository.forget(documentId);
  }

  stop() {
    for (const timer of this._timers.values()) this._clearTimer(timer);
    this._timers.clear();
    this._queue = [];
    if (this._running) this._running.abort.abort();
  }

  status(documentId) {
    return { state: STATE.IDLE, done: 0, total: 0, step: '', error: '', ...(this._status.get(documentId) || {}) };
  }

  async whenIdle() {
    for (;;) {
      if (!this._running && this._queue.length) this._next();
      if (!this._running) return;
      await this._running.done;
    }
  }

  runNow(documentId) {
    this._clearTimer(this._timers.get(documentId));
    this._enqueue(documentId);
    return this.whenIdle();
  }

  _isBusy(documentId) {
    return !!(this._running && this._running.documentId === documentId);
  }

  _enqueue(documentId) {
    this._timers.delete(documentId);
    if (this._isBusy(documentId)) { this._again.add(documentId); return; }
    if (!this._queue.includes(documentId)) this._queue.push(documentId);
    if (!this._running) this._next();
  }

  _next() {
    const documentId = this._queue.shift();
    if (!documentId) return;
    const abort = new AbortController();
    const run = { documentId, abort, done: null };
    this._running = run;
    run.done = this._run(documentId, abort.signal).finally(() => {
      this._running = null;
      if (this._again.delete(documentId)) this._queue.push(documentId);
      this._next();
    });
  }

  async _run(documentId, signal) {
    try {
      await this._readSections(documentId, signal);
      await this._writeBiographies(documentId, signal);
      await this._writeDigest(documentId, signal);
      this._setStatus(documentId, { state: STATE.IDLE, step: '', error: '' });
    } catch (error) {
      if (signal.aborted) return;
      this._setStatus(documentId, { state: STATE.FAILED, error: error.message });
    }
  }

  async _readSections(documentId, signal) {
    for (;;) {
      const document = this._document(documentId);
      if (!document) return;
      const sections = SectionSplitter.split(document.text);
      const pending = this._plan(documentId, sections);
      this._setStatus(documentId, { state: STATE.READING, step: 'sections', done: sections.length - pending.length, total: sections.length });
      if (!pending.length) return;
      await this._readSection(document, pending[0], sections, signal);
    }
  }

  _plan(documentId, sections) {
    const stored = new Map(this._repository.sections(documentId).map((section) => [section.signature, section]));
    const current = new Set(sections.map((section) => section.signature));
    for (const signature of stored.keys()) if (!current.has(signature)) this._repository.removeSection(documentId, signature);
    const pending = [];
    for (const section of sections) {
      const known = stored.get(section.signature);
      if (!known) pending.push(section);
      else if (known.position !== section.position || known.start !== section.start || known.title !== section.title) this._repository.placeSection(documentId, section);
    }
    return pending;
  }

  async _readSection(document, section, sections, signal) {
    const stored = this._repository.sections(document.id);
    const known = EntityMerger.merge(stored).map((entity) => ({ name: entity.name, kind: entity.kind, aliases: entity.aliases }));
    const previous = stored.filter((entry) => entry.position < section.position).pop();
    const kindUsed = document.kind;
    const reply = await WritingCall.json(this._chat, {
      messages: SectionPass.messages(DocumentKinds.of(kindUsed), section, known, previous ? previous.reading.summary : ''),
      modelRef: document.model,
      signal,
      temperature: SectionPass.TEMPERATURE,
      callType: 'editor-writing-section',
    }, SectionPass.SCHEMA);
    if (signal.aborted) return;
    const reading = SectionPass.reading(reply, section.text);
    this._repository.insertSection(document.id, section, reading);
    this._recordKind(document, kindUsed, reading);
  }

  _recordKind(document, kindUsed, reading) {
    if (document.kindSource === 'chosen') return;
    const guessed = DocumentKinds.vote(this._repository.sections(document.id).map((section) => section.reading.kind));
    if (!guessed) return;
    this._documents.recordGuessedKind(document.id, guessed);
    if (!kindUsed && guessed !== DocumentKinds.DEFAULT) this._repository.forget(document.id);
  }

  async _writeBiographies(documentId, signal) {
    const document = this._document(documentId);
    if (!document) return;
    const kind = DocumentKinds.of(document.kind);
    const merged = EntityMerger.merge(this._repository.sections(documentId));
    const stored = new Map(this._repository.entities(documentId).map((entity) => [entity.id, entity]));
    const present = new Set(merged.map((entity) => entity.id));
    for (const id of stored.keys()) if (!present.has(id)) this._repository.removeEntity(documentId, id);
    const stale = merged.filter((entity) => {
      const known = stored.get(entity.id);
      return !known || (known.biographySource !== 'writer' && known.factsSignature !== entity.factsSignature);
    });
    let done = 0;
    for (const entity of merged) {
      const known = stored.get(entity.id);
      if (!stale.includes(entity)) {
        this._repository.saveEntity(documentId, { ...entity, biography: known.biography, biographySource: known.biographySource, factsSignature: known.biographySource === 'writer' ? known.factsSignature : entity.factsSignature });
        continue;
      }
      this._setStatus(documentId, { state: STATE.READING, step: 'biographies', done, total: stale.length });
      const biography = await this._biography(document, kind, entity, signal);
      if (signal.aborted) return;
      this._repository.saveEntity(documentId, { ...entity, biography, biographySource: 'model' });
      done += 1;
    }
  }

  async _biography(document, kind, entity, signal) {
    if (!entity.facts.length) return '';
    return BiographyPass.biography(await WritingCall.text(this._chat, {
      messages: BiographyPass.messages(kind, entity),
      modelRef: document.model,
      signal,
      temperature: BiographyPass.TEMPERATURE,
      callType: 'editor-writing-biography',
    }));
  }

  async _writeDigest(documentId, signal) {
    const document = this._document(documentId);
    if (!document) return;
    const summaries = this._repository.sections(documentId)
      .map((section) => ({ title: section.title, summary: section.reading.summary }))
      .filter((entry) => entry.summary);
    const signature = crypto.createHash('sha1').update(document.kind + JSON.stringify(summaries)).digest('hex').slice(0, 20);
    const stored = this._repository.digest(documentId);
    if (stored && stored.signature === signature) return;
    if (!summaries.length) { this._repository.saveDigest(documentId, signature, ''); return; }
    this._setStatus(documentId, { state: STATE.READING, step: 'summary', done: 0, total: 1 });
    const kind = DocumentKinds.of(document.kind);
    let entries = summaries;
    for (let batches = DigestPass.batches(entries); batches.length > 1; batches = DigestPass.batches(entries)) {
      entries = [];
      for (const batch of batches) entries.push({ title: '', summary: await this._digest(document, kind, batch, true, signal) });
    }
    const digest = await this._digest(document, kind, entries, false, signal);
    if (!signal.aborted) this._repository.saveDigest(documentId, signature, digest);
  }

  async _digest(document, kind, summaries, part, signal) {
    return DigestPass.digest(await WritingCall.text(this._chat, {
      messages: DigestPass.messages(kind, summaries, part),
      modelRef: document.model,
      signal,
      temperature: DigestPass.TEMPERATURE,
      callType: 'editor-writing-digest',
    }));
  }

  _document(documentId) {
    try { return this._documents.open(documentId); } catch (_) { return null; }
  }

  _setStatus(documentId, changes) {
    this._status.set(documentId, { ...this.status(documentId), ...changes });
  }
}

module.exports = WritingIndexer;
