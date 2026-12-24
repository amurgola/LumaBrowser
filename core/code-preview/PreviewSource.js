const fs = require('fs');
const ContainedPath = require('../shared/fs/ContainedPath');

class PreviewSource {
  static LOCAL_HOSTS = ['127.0.0.1', 'localhost', '[::1]'];

  static pathFor(url, root) {
    const pathname = PreviewSource._localPathname(url);
    if (pathname === null) return '';
    const relative = PreviewSource._relativeOf(pathname);
    return PreviewSource._isFileIn(root, relative) ? relative : '';
  }

  static _localPathname(url) {
    try {
      const parsed = new URL(String(url || ''));
      if (!/^https?:$/.test(parsed.protocol) || !PreviewSource.LOCAL_HOSTS.includes(parsed.hostname)) return null;
      return decodeURIComponent(parsed.pathname);
    } catch (_) {
      return null;
    }
  }

  static _relativeOf(pathname) {
    const relative = pathname.replace(/^\/+/, '');
    return !relative || relative.endsWith('/') ? `${relative}index.html` : relative;
  }

  static _isFileIn(root, relative) {
    try {
      return fs.statSync(ContainedPath.resolveWithin(root, relative, { label: 'code folder' })).isFile();
    } catch (_) {
      return false;
    }
  }
}

module.exports = PreviewSource;
