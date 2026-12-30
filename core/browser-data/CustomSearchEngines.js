const { randomUUID } = require('crypto');
const SearchEngines = require('../browser/SearchEngines');

class CustomSearchEngines {
  static QUERY_MARK = '%s';

  static ERRORS = {
    nameMissing: 'Enter a name.',
    nameTaken: 'Another search engine already has this name.',
    notHttp: 'Enter a full address that starts with http:// or https://.',
    markMissing: 'Put %s in the address where the search words go.',
    markRepeated: 'Use %s only once.',
    markInHost: 'Put %s after the site name, for example https://example.com/search?q=%s.',
    gone: 'This search engine was removed. Cancel and add it again.',
  };

  constructor(db) {
    this._db = db;
  }

  save({ id = null, name, url }) {
    const engines = SearchEngines.custom(this._db);
    if (id && !engines.some((engine) => engine.id === id)) return { success: false, errors: { name: CustomSearchEngines.ERRORS.gone } };
    const entry = { id: id || `custom-${randomUUID()}`, name: String(name || '').trim(), url: String(url || '').trim() };
    const errors = this._errorsOf(entry);
    if (Object.keys(errors).length) return { success: false, errors };
    const engine = { ...entry, home: new URL(entry.url).origin };
    this._write(id ? engines.map((existing) => (existing.id === id ? engine : existing)) : [...engines, engine]);
    return { success: true, engine };
  }

  remove(id) {
    this._write(SearchEngines.custom(this._db).filter((engine) => engine.id !== id));
    return { success: true };
  }

  _errorsOf({ id, name, url }) {
    const nameError = this._nameError(id, name);
    const urlError = CustomSearchEngines._urlError(url);
    return { ...(nameError ? { name: nameError } : {}), ...(urlError ? { url: urlError } : {}) };
  }

  _nameError(id, name) {
    if (!name) return CustomSearchEngines.ERRORS.nameMissing;
    const taken = SearchEngines.all(this._db).some((engine) => engine.id !== id && engine.name.toLowerCase() === name.toLowerCase());
    return taken ? CustomSearchEngines.ERRORS.nameTaken : null;
  }

  static _urlError(url) {
    const { notHttp, markMissing, markRepeated, markInHost } = CustomSearchEngines.ERRORS;
    if (!/^https?:\/\//i.test(url)) return notHttp;
    const marks = url.split(CustomSearchEngines.QUERY_MARK).length - 1;
    if (marks === 0) return URL.canParse(url) ? markMissing : notHttp;
    if (marks > 1) return markRepeated;
    const siteName = url.replace(/^https?:\/\//i, '').split(/[/?#]/)[0];
    if (siteName.includes(CustomSearchEngines.QUERY_MARK)) return markInHost;
    return URL.canParse(url) ? null : notHttp;
  }

  _write(engines) {
    this._db.set(SearchEngines.CUSTOM_KEY, engines);
  }
}

module.exports = CustomSearchEngines;
