export default class SearchEngineChoice {
  static DEFAULT = 'duckduckgo';

  static FALLBACK = { id: SearchEngineChoice.DEFAULT, name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s' };

  constructor() {
    this.engines = [SearchEngineChoice.FALLBACK];
    this.id = SearchEngineChoice.DEFAULT;
  }

  use(engines, id) {
    this.engines = engines;
    if (!this.select(id)) this.id = SearchEngineChoice.DEFAULT;
  }

  isKnown(id) {
    return this.engines.some((engine) => engine.id === id);
  }

  select(id) {
    if (!this.isKnown(id)) return false;
    this.id = id;
    return true;
  }

  name() {
    return this._engine().name;
  }

  searchUrl(query) {
    return this._engine().url.replace('%s', encodeURIComponent(query));
  }

  placeholder() {
    return `Search ${this.name()} or enter address`;
  }

  _engine() {
    return this.engines.find((engine) => engine.id === this.id) || SearchEngineChoice.FALLBACK;
  }
}
