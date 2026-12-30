class ViewSource {
  static PREFIX = 'view-source:';
  static READABLE = /^(https?|file):/i;

  static isAddress(url) {
    return String(url || '').toLowerCase().startsWith(ViewSource.PREFIX);
  }

  static addressFor(url) {
    return ViewSource.READABLE.test(url || '') ? ViewSource.PREFIX + url : null;
  }

  static pageOf(url) {
    return ViewSource.isAddress(url) ? String(url).slice(ViewSource.PREFIX.length) : String(url || '');
  }

  static committedUrl(webContents, url) {
    if (typeof webContents.getURL !== 'function') return url;
    const shown = webContents.getURL();
    return ViewSource.isAddress(shown) && ViewSource.pageOf(shown) === url ? shown : url;
  }
}

module.exports = ViewSource;
