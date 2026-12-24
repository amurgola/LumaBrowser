export default class LazyFeature {
  constructor(load, build) {
    this._load = load;
    this._build = build;
    this._pending = null;
    this.loaded = null;
  }

  get() {
    if (!this._pending) this._pending = this._load().then((module) => { this.loaded = this._build(module.default); return this.loaded; });
    return this._pending;
  }
}
