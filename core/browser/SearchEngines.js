class SearchEngines {
  static ENGINES = [
    { id: 'duckduckgo', name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s', home: 'https://duckduckgo.com' },
    { id: 'google', name: 'Google', url: 'https://www.google.com/search?q=%s', home: 'https://www.google.com' },
    { id: 'bing', name: 'Bing', url: 'https://www.bing.com/search?q=%s', home: 'https://www.bing.com' },
    { id: 'brave', name: 'Brave Search', url: 'https://search.brave.com/search?q=%s', home: 'https://search.brave.com' },
    { id: 'startpage', name: 'Startpage', url: 'https://www.startpage.com/do/search?q=%s', home: 'https://www.startpage.com' },
  ];

  static DEFAULT_ID = 'duckduckgo';
  static SETTINGS_KEY = 'searchEngine';
  static CUSTOM_KEY = 'customSearchEngines';

  static all(db) {
    return [...SearchEngines.ENGINES, ...SearchEngines.custom(db)];
  }

  static custom(db) {
    const stored = SearchEngines._read(db, SearchEngines.CUSTOM_KEY, []);
    return Array.isArray(stored) ? stored : [];
  }

  static byId(id, db) {
    const engines = SearchEngines.all(db);
    return engines.find((engine) => engine.id === id) || engines.find((engine) => engine.id === SearchEngines.DEFAULT_ID);
  }

  static urlFor(id, query, db) {
    const engine = SearchEngines.byId(id, db);
    return engine.url.replace('%s', encodeURIComponent(String(query || '').trim()));
  }

  static currentId(db) {
    return SearchEngines.byId(SearchEngines._read(db, SearchEngines.SETTINGS_KEY, SearchEngines.DEFAULT_ID), db).id;
  }

  static _read(db, key, fallback) {
    if (!db || typeof db.get !== 'function') return fallback;
    try {
      return db.get(key, fallback);
    } catch (_) {
      return fallback;
    }
  }
}

module.exports = SearchEngines;
