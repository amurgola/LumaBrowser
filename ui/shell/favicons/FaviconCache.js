export default class FaviconCache {
  constructor({ onHostIcon } = {}) {
    this._icons = new Map();
    this._broken = new Set();
    this._onHostIcon = onHostIcon || (() => {});
  }

  static host(url) {
    try { return new URL(url).hostname; } catch { return ''; }
  }

  static letter(url, title) {
    return ((title || FaviconCache.host(url) || '').trim()[0] || '').toUpperCase();
  }

  remember(url, icon) {
    const host = FaviconCache.host(url);
    if (!host || !icon || this._icons.get(host) === icon) return;
    this._icons.set(host, icon);
    this._onHostIcon(host);
  }

  store(host, dataUrl) {
    const changed = this._icons.get(host) !== dataUrl;
    this._icons.set(host, dataUrl);
    if (changed) this._onHostIcon(host);
  }

  urlFor(url) {
    const host = FaviconCache.host(url);
    const icon = host ? (this._icons.get(host) || '') : '';
    return this._broken.has(icon) ? '' : icon;
  }

  async prefetch(urls) {
    const api = window.browserDataAPI;
    if (!api || typeof api.getFavicons !== 'function') return false;
    const hosts = [...new Set(urls.map(FaviconCache.host).filter((h) => h && !this._icons.has(h)))];
    if (!hosts.length) return false;
    try {
      return this._mergeFetched(await api.getFavicons(hosts));
    } catch (_) { return false; }
  }

  rowIcon(url, title) {
    return { iconSrc: this.urlFor(url), letter: FaviconCache.letter(url, title) || '?' };
  }

  markBroken(src) {
    if (!src || this._broken.has(src)) return false;
    this._broken.add(src);
    return true;
  }

  isBroken(src) {
    return this._broken.has(src);
  }

  _mergeFetched(res) {
    let changed = false;
    if (res && typeof res === 'object') {
      for (const [host, icon] of Object.entries(res)) {
        if (icon && !this._icons.has(host)) { this._icons.set(host, icon); changed = true; }
      }
    }
    return changed;
  }
}
