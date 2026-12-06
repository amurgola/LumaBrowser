class SiteSetupTab {
  static WEB_PROTOCOLS = ['http:', 'https:'];

  static of(entry) {
    if (!SiteSetupTab._isBrowsedPage(entry)) return null;
    const host = SiteSetupTab.hostOf(entry.url);
    if (!host) return null;
    return { id: entry.id, url: String(entry.url), host, partition: entry.partition || '', persisted: !!entry.keepAlive };
  }

  static hostOf(url) {
    try {
      const parsed = new URL(String(url || ''));
      return SiteSetupTab.WEB_PROTOCOLS.includes(parsed.protocol) ? parsed.hostname.toLowerCase() : '';
    } catch (_) {
      return '';
    }
  }

  static _isBrowsedPage(entry) {
    if (!entry || entry.id == null || entry.hidden) return false;
    if (typeof entry.isRegularBrowsing === 'function' && !entry.isRegularBrowsing()) return false;
    return !(typeof entry.isPrivate === 'function' && entry.isPrivate());
  }
}

module.exports = SiteSetupTab;
