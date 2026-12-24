const SenderStream = require('../shared/ipc/SenderStream');
const DownloadSource = require('./DownloadSource');
const DownloadedFile = require('./DownloadedFile');
const ModelDownloadChannel = require('./ModelDownloadChannel');
const ModelDownloadProgress = require('./ModelDownloadProgress');
const ModelDownloadStreams = require('./ModelDownloadStreams');

const { PROGRESS, PAUSED, DONE, FAILED, CANCELLED } = DownloadSource.STATES;
const END_STATES = { done: DONE, finalize: DONE, error: FAILED, canceled: CANCELLED, paused: PAUSED };
const KEPT_OUT_OF_STORAGE = ['lastAt', 'toldAt', 'restored'];

class ModelDownloadSource extends DownloadSource {
  static ID = 'model';
  static STORAGE_KEY = 'core.downloads.models';
  static HISTORY_LIMIT = 50;
  static STALE_MS = 5 * 60 * 1000;
  static SWEEP_MS = 30 * 1000;
  static PROGRESS_EVERY_MS = 250;
  static STILL_RUNNING = 'Download is still in progress';
  static NOT_RUNNING = 'Download is not in progress';
  static NOT_RESUMABLE = 'This download cannot be resumed from here. Start it again where you found it.';
  static NOT_STARTED = 'The download could not start.';
  static STOPPED = 'Stopped without a result.';

  constructor({ db = null, observe = (fn) => SenderStream.observe(fn), now = () => Date.now(), files = DownloadedFile } = {}) {
    super();
    this._db = db;
    this._observe = observe;
    this._now = now;
    this._files = files;
    this._records = new Map();
    this._running = new Map();
    this._channels = new Map();
    this._asked = new Map();
    this._returning = new Map();
    this._opened = new Map();
    this._nextId = 1;
    this._off = null;
    this._timer = null;
    this._load();
  }

  get id() {
    return ModelDownloadSource.ID;
  }

  keepIn(db) {
    this._db = db;
    this._load();
    return this;
  }

  start() {
    if (this._off) return this;
    this._off = this._observe((channel, message) => this.onMessage(channel, message));
    this._timer = setInterval(() => this.sweep(), ModelDownloadSource.SWEEP_MS);
    if (typeof this._timer.unref === 'function') this._timer.unref();
    return this;
  }

  stop() {
    if (this._off) this._off();
    this._off = null;
    clearInterval(this._timer);
    this._timer = null;
  }

  channel(name, controls) {
    const channel = new ModelDownloadChannel(name, controls, {
      asked: (entry) => this._ask(name, entry),
      settled: (entry) => this._forgetAsked(name, entry),
    });
    this._channels.set(name, channel);
    return channel;
  }

  channelNamed(name) {
    return this._channels.get(name) || null;
  }

  list() {
    return [...this._records.values()].map((record) => this._listed(record));
  }

  act(action, localId) {
    const record = this._records.get(Number(localId));
    if (!record) return DownloadSource.refused('Download not found');
    const actions = {
      cancel: () => this._stop(record, 'cancel'),
      pause: () => this._stop(record, 'pause'),
      resume: () => this._resume(record),
      remove: () => this._remove(record),
      show: () => this._files.show(record.savePath),
      copy: () => this._files.copy(record.url),
    };
    return actions[action] ? actions[action]() : DownloadSource.refused(DownloadSource.UNKNOWN_ACTION);
  }

  clearFinished() {
    for (const [id, record] of this._records) {
      if ([DONE, FAILED, CANCELLED].includes(record.state)) this._records.delete(id);
    }
    this._forget();
  }

  onMessage(channelName, message) {
    const spec = ModelDownloadStreams.of(channelName);
    if (!spec || !message || typeof message !== 'object' || (spec.skips && spec.skips(message))) return;
    const type = String(message.type || '');
    const stream = `${channelName}|${spec.key(message)}`;
    const record = this._records.get(this._running.get(stream)) || this._open(channelName, spec, stream, message);
    if (!record) return;
    record.lastAt = this._now();
    if (ModelDownloadStreams.ENDING.has(type)) this._end(record, type, message.payload || {});
    else this._advance(record, type, message);
  }

  sweep() {
    const cutoff = this._now() - ModelDownloadSource.STALE_MS;
    for (const id of [...this._running.values()]) {
      const record = this._records.get(id);
      const channel = this._channels.get(record.channel);
      if (record.lastAt >= cutoff || (channel && channel.isBusy())) continue;
      this._end(record, 'error', { message: ModelDownloadSource.STOPPED });
    }
  }

  _open(channelName, spec, stream, message) {
    const type = String(message.type || '');
    const failedAtOnce = type === 'error' && this._waitingRequest(channelName);
    if (!ModelDownloadStreams.OPENING.has(type) && !failedAtOnce) return null;
    const asked = this._takeRequest(channelName);
    const record = this._returningRecord(stream, channelName, asked) || this._newRecord(channelName, spec, message, asked);
    Object.assign(record, { stream, state: PROGRESS, error: '', finishedAt: null, restored: false, step: '', activity: '' });
    if (asked) record.request = { operation: asked.operation, request: asked.request };
    this._running.set(stream, record.id);
    this._records.set(record.id, record);
    this._trim();
    this._save();
    const waiting = this._opened.get(stream);
    if (waiting) { this._opened.delete(stream); waiting(); }
    return record;
  }

  _returningRecord(stream, channelName, asked) {
    const returning = this._records.get(this._returning.get(stream));
    this._returning.delete(stream);
    if (returning) return returning;
    if (!asked) return null;
    const wanted = ModelDownloadSource._signature(asked);
    return [...this._records.values()].find((record) => (
      record.channel === channelName && record.state !== PROGRESS && record.state !== DONE && record.request
      && ModelDownloadSource._signature(record.request) === wanted
    )) || null;
  }

  _newRecord(channelName, spec, message, asked) {
    const channel = this._channels.get(channelName);
    const described = asked && channel ? channel.describe(asked.operation, asked.request) : {};
    const label = ModelDownloadStreams.label(spec, message);
    return {
      id: this._nextId++,
      channel: channelName,
      kind: 'model',
      group: spec.group,
      label,
      origin: described.origin || '',
      url: described.url || '',
      filename: described.filename || ModelDownloadStreams.nameIn(message) || label,
      named: !!described.filename,
      received: 0,
      total: 0,
      percent: null,
      etaMs: null,
      savePath: '',
      startedAt: this._now(),
      request: null,
    };
  }

  _advance(record, type, message) {
    const before = ModelDownloadProgress.phase(record);
    Object.assign(record, ModelDownloadProgress.changes(type, message.payload || {}));
    const name = type === 'start' && !record.named ? ModelDownloadStreams.nameIn(message) : '';
    if (name) record.filename = name;
    const progressOnly = !name && before === ModelDownloadProgress.phase(record) && type !== 'start';
    this._tell(record, progressOnly);
  }

  _end(record, type, payload) {
    const state = END_STATES[type];
    const savePath = payload.destPath || payload.destDir || payload.dir || record.savePath;
    Object.assign(record, { state, savePath, step: '', activity: '', etaMs: null, finishedAt: this._now() });
    if (state === FAILED) record.error = String(payload.message || 'Failed');
    if (state === DONE && record.total) record.received = record.total;
    this._running.delete(record.stream);
    this._save();
    this._tell(record, false);
  }

  _tell(record, progressOnly) {
    const now = this._now();
    if (progressOnly && now - (record.toldAt || 0) < ModelDownloadSource.PROGRESS_EVERY_MS) return;
    record.toldAt = now;
    this.emit('download', this._listed(record));
  }

  _stop(record, how) {
    const channel = this._channels.get(record.channel);
    const able = channel && (how === 'pause' ? channel.canPause : channel.canCancel);
    if (record.state !== PROGRESS || !able) return DownloadSource.refused(ModelDownloadSource.NOT_RUNNING);
    channel[how]();
    return DownloadSource.OK;
  }

  async _resume(record) {
    const channel = this._channels.get(record.channel);
    if (record.state === PROGRESS) return DownloadSource.refused(ModelDownloadSource.STILL_RUNNING);
    if (!this._canResume(record, channel)) return DownloadSource.refused(ModelDownloadSource.NOT_RESUMABLE);
    const stream = record.stream;
    this._returning.set(stream, record.id);
    const opened = new Promise((resolve) => { this._opened.set(stream, resolve); }).then(() => DownloadSource.OK);
    const settled = Promise.resolve()
      .then(() => channel.run(record.request.operation, record.request.request))
      .then((result) => ModelDownloadSource._answerOf(result), (error) => DownloadSource.refused((error && error.message) || String(error)));
    const answer = await Promise.race([opened, settled]);
    if (!answer.success) { this._returning.delete(stream); this._opened.delete(stream); }
    return answer;
  }

  _remove(record) {
    if (record.state === PROGRESS) return DownloadSource.refused(ModelDownloadSource.STILL_RUNNING);
    this._records.delete(record.id);
    this._forget();
    return DownloadSource.OK;
  }

  _forget() {
    this._save();
    this.emit('changed');
  }

  _canResume(record, channel) {
    return !!(record.request && channel && channel.canStart(record.request.operation));
  }

  _listed(record) {
    const missing = record.state === DONE && !!record.savePath && !this._files.exists(record.savePath);
    const { id, kind, group, label, origin, filename, url, state, received, total, percent, etaMs, error, savePath, startedAt, finishedAt } = record;
    return {
      id, kind, group, label, origin, filename, url, state, received, total, percent, etaMs, savePath, startedAt, finishedAt,
      error: error || '',
      phase: ModelDownloadProgress.phase(record),
      missing,
      restored: !!record.restored,
      actions: this._actions(record, missing),
    };
  }

  _actions(record, missing) {
    const channel = this._channels.get(record.channel);
    const link = record.url ? ['copy'] : [];
    if (record.state === PROGRESS) return [...link, ...(channel && channel.canPause ? ['pause'] : []), ...(channel && channel.canCancel ? ['cancel'] : [])];
    if (record.state === DONE) return [...link, ...(record.savePath && !missing ? ['show'] : []), 'remove'];
    return [...link, ...(this._canResume(record, channel) ? ['resume'] : []), 'remove'];
  }

  _ask(channelName, entry) {
    if (!this._asked.has(channelName)) this._asked.set(channelName, []);
    this._asked.get(channelName).push(entry);
  }

  _forgetAsked(channelName, entry) {
    const waiting = this._asked.get(channelName) || [];
    const at = waiting.indexOf(entry);
    if (at >= 0) waiting.splice(at, 1);
  }

  _waitingRequest(channelName) {
    return (this._asked.get(channelName) || [])[0] || null;
  }

  _takeRequest(channelName) {
    return (this._asked.get(channelName) || []).shift() || null;
  }

  _trim() {
    const finished = [...this._records.values()].filter((record) => [DONE, FAILED, CANCELLED].includes(record.state));
    while (this._records.size > ModelDownloadSource.HISTORY_LIMIT && finished.length) this._records.delete(finished.shift().id);
  }

  _load() {
    if (!this._db) return;
    let stored = [];
    try { stored = this._db.get(ModelDownloadSource.STORAGE_KEY, []) || []; } catch (_) { stored = []; }
    if (!Array.isArray(stored)) return;
    for (const raw of stored.slice(-ModelDownloadSource.HISTORY_LIMIT)) {
      if (!raw || !Number.isInteger(raw.id) || !raw.channel) continue;
      const state = raw.state === PROGRESS ? PAUSED : raw.state;
      this._records.set(raw.id, { ...raw, state, step: '', activity: '', etaMs: null, restored: true });
      this._nextId = Math.max(this._nextId, raw.id + 1);
    }
  }

  _save() {
    if (!this._db) return;
    const stored = [...this._records.values()].map((record) => {
      const kept = { ...record };
      for (const field of KEPT_OUT_OF_STORAGE) delete kept[field];
      return kept;
    });
    try { this._db.set(ModelDownloadSource.STORAGE_KEY, stored); } catch (_) {}
  }

  static _answerOf(result) {
    const refusedIt = result && result.success === false && !result.canceled && !result.paused;
    return refusedIt ? DownloadSource.refused(result.error || ModelDownloadSource.NOT_STARTED) : DownloadSource.OK;
  }

  static _signature(asked) {
    return JSON.stringify([asked.operation, asked.request]);
  }
}

module.exports = ModelDownloadSource;
