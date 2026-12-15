const path = require('path');

class SharedUiRoute {
  static PREFIX = '/llm-ui/';
  static DIR = path.join(__dirname, '..', 'llm-server', 'ui');

  static routeFor(host) {
    return { match: { host, path: SharedUiRoute.PREFIX }, source: { type: 'directory', root: SharedUiRoute.DIR } };
  }

  static fileFor(url) {
    let pathname;
    try { pathname = decodeURIComponent(new URL(url).pathname); } catch (_) { return null; }
    if (!pathname.startsWith(SharedUiRoute.PREFIX)) return null;
    const file = path.resolve(SharedUiRoute.DIR, pathname.slice(SharedUiRoute.PREFIX.length));
    return file.startsWith(SharedUiRoute.DIR + path.sep) ? file : null;
  }
}

module.exports = SharedUiRoute;
