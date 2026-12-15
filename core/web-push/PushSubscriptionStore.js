const OsKeychain = require('../shared/OsKeychain');
const FileMutationQueue = require('../shell/FileMutationQueue');

class PushSubscriptionStore {
  static DATA_KEY = 'core.webPush.state';
  static VERSION = 1;
  static MAX_RECEIVED_IDS = 100;

  constructor(db, { cipher = new OsKeychain(), log = console } = {}) {
    this._db = db;
    this._cipher = cipher;
    this._log = log;
    this._state = null;
    this._writes = new FileMutationQueue();
  }

  async open() {
    await this._cipher.ready();
    const record = this._db.get(PushSubscriptionStore.DATA_KEY, null);
    const { text, stale } = await this._cipher.open(record);
    this._state = PushSubscriptionStore._parse(text);
    if (stale) this._save();
  }

  idle() {
    return this._writes.run(PushSubscriptionStore.DATA_KEY, () => {});
  }

  device() {
    const device = this._current().device;
    return device ? { ...device } : null;
  }

  setDevice(device) {
    this._current().device = { androidId: String(device.androidId), securityToken: String(device.securityToken) };
    this._save();
  }

  all() {
    return this._current().subscriptions.map(PushSubscriptionStore._copy);
  }

  find(partition, scope) {
    const found = this._current().subscriptions.find((s) => s.partition === partition && s.scope === scope);
    return found ? PushSubscriptionStore._copy(found) : null;
  }

  byAppId(appId) {
    const found = this._current().subscriptions.find((s) => s.appId === appId);
    return found ? PushSubscriptionStore._copy(found) : null;
  }

  add(subscription) {
    this._current().subscriptions.push(PushSubscriptionStore._copy(subscription));
    this._save();
  }

  remove(appId) {
    const state = this._current();
    const kept = state.subscriptions.filter((s) => s.appId !== appId);
    if (kept.length === state.subscriptions.length) return false;
    state.subscriptions = kept;
    this._save();
    return true;
  }

  receivedIds() {
    return this._current().receivedIds.slice();
  }

  noteReceived(persistentId) {
    const state = this._current();
    if (!persistentId) return true;
    if (state.receivedIds.includes(persistentId)) return false;
    state.receivedIds = [...state.receivedIds, persistentId].slice(-PushSubscriptionStore.MAX_RECEIVED_IDS);
    this._save();
    return true;
  }

  _current() {
    if (!this._state) this._state = PushSubscriptionStore._empty();
    return this._state;
  }

  _save() {
    const text = JSON.stringify({ v: PushSubscriptionStore.VERSION, ...this._current() });
    this._writes.run(PushSubscriptionStore.DATA_KEY, async () => {
      const sealed = await this._cipher.seal(text);
      this._db.set(PushSubscriptionStore.DATA_KEY, { v: PushSubscriptionStore.VERSION, ...sealed });
    }).catch((err) => this._log.error('[web-push] the push subscriptions could not be stored:', err && err.message));
  }

  static _parse(text) {
    let parsed = null;
    try { parsed = text ? JSON.parse(text) : null; } catch (_) { parsed = null; }
    if (!parsed || typeof parsed !== 'object') return PushSubscriptionStore._empty();
    return {
      device: parsed.device && parsed.device.androidId && parsed.device.securityToken ? parsed.device : null,
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions.filter((s) => s && s.appId && s.keys) : [],
      receivedIds: Array.isArray(parsed.receivedIds) ? parsed.receivedIds.map(String) : [],
    };
  }

  static _empty() {
    return { device: null, subscriptions: [], receivedIds: [] };
  }

  static _copy(subscription) {
    return { ...subscription, keys: { ...subscription.keys } };
  }
}

module.exports = PushSubscriptionStore;
