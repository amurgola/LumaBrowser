const SettingsValueStore = require('../database/SettingsValueStore');

class UsageStore extends SettingsValueStore {
  static STORAGE_KEY = 'core.sharing.usage';
  static MODEL_MAX_LENGTH = 200;

  constructor(db) {
    super(db, UsageStore.STORAGE_KEY);
  }

  record(principalId, { tokens = 0, images = 0, videos = 0, model = null, promptTokens = 0, completionTokens = 0 } = {}) {
    if (!principalId) return;
    const delta = UsageStore._counters({ totalTokens: tokens, images, videos });
    if (!delta.totalTokens && !delta.images && !delta.videos) return;
    this._addToCaller(principalId, delta, UsageStore._modelDelta(model, delta, { promptTokens, completionTokens }));
  }

  get(principalId) {
    const entry = this._read()[principalId] || {};
    const models = UsageStore._modelLines(entry.models);
    return { ...UsageStore._counters(entry), updatedAt: entry.updatedAt || null, ...(Object.keys(models).length ? { models } : {}) };
  }

  remove(principalId) {
    const all = this._read();
    if (!(principalId in all)) return;
    delete all[principalId];
    this._write(all);
  }

  _emptyValue() {
    return {};
  }

  _hasValidShape(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  _addToCaller(principalId, delta, modelDelta) {
    const all = this._read();
    const stored = all[principalId] || {};
    const current = UsageStore._counters(stored);
    const models = UsageStore._withModelDelta(UsageStore._modelLines(stored.models), modelDelta);
    all[principalId] = {
      totalTokens: current.totalTokens + delta.totalTokens,
      images: current.images + delta.images,
      videos: current.videos + delta.videos,
      updatedAt: new Date().toISOString(),
      ...(Object.keys(models).length ? { models } : {}),
    };
    this._write(all);
  }

  static _modelDelta(model, delta, { promptTokens, completionTokens }) {
    const name = String(model || '').trim().slice(0, UsageStore.MODEL_MAX_LENGTH);
    if (!name) return null;
    return { name, line: { ...delta, requests: 1, promptTokens: UsageStore._toCount(promptTokens), completionTokens: UsageStore._toCount(completionTokens) } };
  }

  static _withModelDelta(models, modelDelta) {
    if (!modelDelta) return models;
    const current = UsageStore._modelLine(models[modelDelta.name] || {});
    const sum = {};
    for (const field of Object.keys(current)) sum[field] = current[field] + modelDelta.line[field];
    return { ...models, [modelDelta.name]: sum };
  }

  static _modelLines(models) {
    if (!models || typeof models !== 'object' || Array.isArray(models)) return {};
    return Object.fromEntries(Object.entries(models).map(([name, line]) => [name, UsageStore._modelLine(line || {})]));
  }

  static _modelLine(line) {
    return {
      requests: UsageStore._toCount(line.requests),
      promptTokens: UsageStore._toCount(line.promptTokens),
      completionTokens: UsageStore._toCount(line.completionTokens),
      ...UsageStore._counters(line),
    };
  }

  static _counters({ totalTokens, images, videos }) {
    return {
      totalTokens: UsageStore._toCount(totalTokens),
      images: UsageStore._toCount(images),
      videos: UsageStore._toCount(videos),
    };
  }

  static _toCount(value) {
    const count = Math.floor(Number(value));
    return Number.isFinite(count) && count > 0 ? count : 0;
  }
}

module.exports = UsageStore;
