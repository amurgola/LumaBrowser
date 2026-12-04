class AcceptChStore {
  static NAVIGATION = 'mainFrame';

  static _byOrigin = new Map();

  static recordResponse(details) {
    if (!details || details.resourceType !== AcceptChStore.NAVIGATION) return;
    const origin = AcceptChStore._secureOrigin(details.url);
    const header = AcceptChStore._headerValue(details.responseHeaders, 'accept-ch');
    if (!origin || header === null) return;
    AcceptChStore._byOrigin.set(origin, AcceptChStore._parseList(header));
  }

  static requestedFor(details) {
    const origin = details ? AcceptChStore._secureOrigin(details.url) : null;
    const requested = origin ? AcceptChStore._byOrigin.get(origin) : null;
    if (!requested || AcceptChStore._topOrigin(details) !== origin) return new Set();
    return requested;
  }

  static clear() {
    AcceptChStore._byOrigin.clear();
  }

  static _topOrigin(details) {
    if (details.resourceType === AcceptChStore.NAVIGATION) return AcceptChStore._secureOrigin(details.url);
    const top = AcceptChStore._read(AcceptChStore._read(details.frame, 'top'), 'url');
    return top ? AcceptChStore._secureOrigin(top) : null;
  }

  static _secureOrigin(url) {
    try {
      const parsed = new URL(url);
      const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
      return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && loopback) ? parsed.origin : null;
    } catch (_) {
      return null;
    }
  }

  static _headerValue(headers, lowerName) {
    if (!headers || typeof headers !== 'object') return null;
    const key = Object.keys(headers).find((name) => name.toLowerCase() === lowerName);
    if (key === undefined) return null;
    const value = headers[key];
    return Array.isArray(value) ? value.join(',') : String(value);
  }

  static _parseList(header) {
    return new Set(header.split(',').map((token) => token.trim().toLowerCase()).filter(Boolean));
  }

  static _read(target, property) {
    try { return target ? target[property] : null; } catch (_) { return null; }
  }
}

module.exports = AcceptChStore;
