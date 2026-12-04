const ChromeIdentity = require('../ChromeIdentity');
const AcceptChStore = require('./AcceptChStore');

class ClientHintHeaders {
  static ALWAYS_LOWER = ['sec-ch-ua', 'sec-ch-ua-mobile', 'sec-ch-ua-platform'];

  static CHROME_ORDER = [
    'sec-ch-ua', 'sec-ch-ua-mobile', 'sec-ch-ua-full-version', 'sec-ch-ua-arch', 'sec-ch-ua-platform',
    'sec-ch-ua-platform-version', 'sec-ch-ua-model', 'sec-ch-ua-bitness', 'sec-ch-ua-wow64',
    'sec-ch-ua-full-version-list', 'sec-ch-ua-form-factors',
  ];

  static ANCHORS = ['upgrade-insecure-requests', 'user-agent'];

  static rewrite(headers, request = null) {
    if (!headers || typeof headers !== 'object') return headers;
    const hints = ClientHintHeaders._hintsFor(headers, request);
    ClientHintHeaders._placeHints(headers, hints);
    return headers;
  }

  static _hintsFor(headers, request) {
    const overrides = ChromeIdentity.HIGH_ENTROPY_OVERRIDES;
    const present = new Set(Object.keys(headers).map((key) => key.toLowerCase()));
    const requested = AcceptChStore.requestedFor(request);
    const hints = {};
    for (const lower of ClientHintHeaders.CHROME_ORDER) {
      if (ClientHintHeaders.ALWAYS_LOWER.includes(lower)) hints[ClientHintHeaders._lowEntropyName(lower)] = ClientHintHeaders._lowEntropyValue(lower);
      else if (present.has(lower) || requested.has(lower)) hints[ClientHintHeaders._canonicalName(lower)] = overrides[lower];
    }
    return hints;
  }

  static _placeHints(headers, hints) {
    const entries = Object.entries(headers);
    for (const key of Object.keys(headers)) delete headers[key];
    let placed = false;
    for (const [key, value] of entries) {
      const lower = key.toLowerCase();
      const isHint = ClientHintHeaders._isUaHint(lower);
      if (!placed && (isHint || ClientHintHeaders.ANCHORS.includes(lower))) {
        Object.assign(headers, hints);
        placed = true;
      }
      if (!isHint) headers[key] = value;
    }
    if (!placed) Object.assign(headers, hints);
  }

  static _isUaHint(lower) {
    return ClientHintHeaders.CHROME_ORDER.includes(lower);
  }

  static _lowEntropyName(lower) {
    return Object.keys(ChromeIdentity.LOW_ENTROPY_HEADERS).find((name) => name.toLowerCase() === lower);
  }

  static _lowEntropyValue(lower) {
    return ChromeIdentity.LOW_ENTROPY_HEADERS[ClientHintHeaders._lowEntropyName(lower)];
  }

  static _canonicalName(lower) {
    return lower.replace(/(^|-)([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());
  }
}

module.exports = ClientHintHeaders;
