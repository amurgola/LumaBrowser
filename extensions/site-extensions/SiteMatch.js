class SiteMatch {
  static WEB_PROTOCOLS = ['http:', 'https:'];

  static siteOf(url) {
    try {
      const parsed = new URL(String(url || ''));
      if (!SiteMatch.WEB_PROTOCOLS.includes(parsed.protocol)) return null;
      return SiteMatch.normalize(parsed.hostname);
    } catch (_) {
      return null;
    }
  }

  static normalize(site) {
    const host = String(site || '').trim().toLowerCase()
      .replace(/^[a-z]+:\/\//, '')
      .replace(/[/?#].*$/, '')
      .replace(/:\d+$/, '')
      .replace(/^www\./, '');
    return /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(host) ? host : null;
  }

  static covers(site, url) {
    const pageSite = SiteMatch.siteOf(url);
    return !!pageSite && !!site && (pageSite === site || pageSite.endsWith(`.${site}`));
  }
}

module.exports = SiteMatch;
