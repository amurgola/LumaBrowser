class ClickUpTokenReader {
  static PATTERN = /\bpk_\d+_[A-Z0-9]{16,}\b/i;

  static COPIED_KEY = 'luma.hub.clickupTokenCopied';

  static PAGE_JS = `(() => {
  const pattern = ${String(ClickUpTokenReader.PATTERN)};
  const copied = Symbol.for(${JSON.stringify(ClickUpTokenReader.COPIED_KEY)});
  const clipboard = navigator.clipboard;
  if (clipboard && !(copied in window)) {
    window[copied] = null;
    const write = clipboard.writeText;
    clipboard.writeText = function (text) {
      const found = pattern.exec(String(text || ''));
      if (!found) return write.call(this, text);
      window[copied] = found[0];
      return write.call(this, text).catch(() => undefined);
    };
  }
  if (window[copied]) {
    const token = window[copied];
    window[copied] = null;
    return token;
  }
  for (const field of document.querySelectorAll('input, textarea')) {
    const found = pattern.exec(String(field.value || ''));
    if (found) return found[0];
  }
  const texts = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(node.parentNode.nodeName)) continue;
    const found = pattern.exec(node.nodeValue || '');
    if (found) return found[0];
  }
  return null;
})()`;

  constructor({ tabs, readClipboard = () => '' }) {
    this._tabs = tabs;
    this._readClipboard = readClipboard;
  }

  async read(tabId) {
    return (await this._fromPage(tabId)) || this._fromClipboard();
  }

  async _fromPage(tabId) {
    try {
      return ClickUpTokenReader.find(await this._tabs.run(tabId, ClickUpTokenReader.PAGE_JS));
    } catch (_) {
      return null;
    }
  }

  _fromClipboard() {
    try {
      return ClickUpTokenReader.find(this._readClipboard());
    } catch (_) {
      return null;
    }
  }

  static find(text) {
    const found = ClickUpTokenReader.PATTERN.exec(String(text || ''));
    return found ? found[0] : null;
  }
}

module.exports = ClickUpTokenReader;
