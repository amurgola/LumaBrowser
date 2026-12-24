export default class LandingStartStore {
  static KEY = 'luma.chat.landingStarts';

  static DEFAULT = 'default:';
  static CUSTOM = 'custom:';

  static KINDS = Object.freeze(['tab', 'conversation']);

  static MAX_TITLE = 60;
  static MAX_TEXT = 4000;

  constructor(storage = LandingStartStore._pageStorage(), newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)) {
    this._storage = storage;
    this._newId = newId;
  }

  read() {
    let stored = null;
    try { stored = JSON.parse(this._storage.getItem(LandingStartStore.KEY) || 'null'); } catch (_) { stored = null; }
    const prefs = stored && typeof stored === 'object' ? stored : {};
    return {
      hidden: (Array.isArray(prefs.hidden) ? prefs.hidden : []).filter((kind) => LandingStartStore.KINDS.includes(kind)),
      removed: (Array.isArray(prefs.removed) ? prefs.removed : []).filter((key) => typeof key === 'string'),
      edited: prefs.edited && typeof prefs.edited === 'object' ? prefs.edited : {},
      custom: (Array.isArray(prefs.custom) ? prefs.custom : []).filter((starter) => starter && starter.id && starter.title && starter.seed),
    };
  }

  isCustomised() {
    const prefs = this.read();
    return prefs.hidden.length > 0 || prefs.removed.length > 0 || Object.keys(prefs.edited).length > 0 || prefs.custom.length > 0;
  }

  hideKind(kind) {
    const prefs = this.read();
    if (!LandingStartStore.KINDS.includes(kind) || prefs.hidden.includes(kind)) return;
    this._write({ ...prefs, hidden: prefs.hidden.concat(kind) });
  }

  removeSeed(key) {
    const prefs = this.read();
    if (LandingStartStore._isCustom(key)) {
      this._write({ ...prefs, custom: prefs.custom.filter((starter) => LandingStartStore.CUSTOM + starter.id !== key) });
      return;
    }
    const edited = { ...prefs.edited };
    delete edited[key];
    this._write({ ...prefs, edited, removed: prefs.removed.includes(key) ? prefs.removed : prefs.removed.concat(key) });
  }

  saveSeed(key, fields) {
    const starter = LandingStartStore._clean(fields);
    if (!starter) return null;
    const prefs = this.read();
    if (!key) {
      const id = this._newId();
      this._write({ ...prefs, custom: prefs.custom.concat({ id, ...starter }) });
      return LandingStartStore.CUSTOM + id;
    }
    if (LandingStartStore._isCustom(key)) {
      this._write({ ...prefs, custom: prefs.custom.map((existing) => (LandingStartStore.CUSTOM + existing.id === key ? { id: existing.id, ...starter } : existing)) });
      return key;
    }
    this._write({ ...prefs, edited: { ...prefs.edited, [key]: starter } });
    return key;
  }

  reset() {
    try { this._storage.removeItem(LandingStartStore.KEY); } catch (_) {}
  }

  _write(prefs) {
    try { this._storage.setItem(LandingStartStore.KEY, JSON.stringify(prefs)); } catch (_) {}
  }

  static _isCustom(key) {
    return String(key || '').startsWith(LandingStartStore.CUSTOM);
  }

  static _clean(fields) {
    const text = (value, max) => String(value == null ? '' : value).trim().slice(0, max);
    const title = text(fields && fields.title, LandingStartStore.MAX_TITLE);
    const seed = text(fields && fields.seed, LandingStartStore.MAX_TEXT);
    return title && seed ? { title, desc: text(fields.desc, LandingStartStore.MAX_TEXT), seed } : null;
  }

  static _pageStorage() {
    try { if (typeof window !== 'undefined' && window.localStorage) return window.localStorage; } catch (_) {}
    return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  }
}
