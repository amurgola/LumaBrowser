const KeyInput = require('../../../../core/browser/widgets/KeyInput');

function focusBox(selector) {
  const box = document.querySelector(selector);
  if (!box) return false;
  box.focus();
  return document.activeElement === box || box.contains(document.activeElement);
}

function readBox(selector) {
  const box = document.querySelector(selector);
  if (!box) return null;
  const text = 'value' in box && typeof box.value === 'string' ? box.value : (box.innerText || box.textContent || '');
  return String(text).replace(/\u00a0/g, ' ').trim();
}

class ReplyPage {
  static WAIT_MS = 15000;
  static APPEAR_MS = 15000;
  static POLL_MS = 500;
  static SUBMIT_KEY = 'Return';
  static MULTI_LINE = 'The text has a line break, which this app would send early; nothing was typed.';

  constructor({ browser, tabs, tabId, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), keys = KeyInput }) {
    this._browser = browser;
    this._tabs = tabs;
    this._tabId = tabId;
    this._sleep = sleep;
    this._keys = keys;
  }

  get tabId() {
    return this._tabId;
  }

  run(code) {
    return this._tabs.run(this._tabId, code);
  }

  call(fn, ...args) {
    return this._tabs.run(this._tabId, `(${fn.toString()})(${args.map((arg) => JSON.stringify(arg)).join(', ')})`);
  }

  async waitFor(selector, timeout = ReplyPage.WAIT_MS) {
    if (typeof this._browser.waitFor !== 'function') return false;
    try {
      const found = await this._browser.waitFor(this._tabId, { selector, timeout });
      return !!found && found.success !== false;
    } catch (_) {
      return false;
    }
  }

  async waitUntil(timeout, fn, ...args) {
    const tries = Math.max(1, Math.ceil(timeout / ReplyPage.POLL_MS));
    for (let i = 0; i < tries; i++) {
      try { if (await this.call(fn, ...args) === true) return true; } catch (_) {}
      await this._sleep(ReplyPage.POLL_MS);
    }
    return false;
  }

  async post({ composer, text, submit = { key: ReplyPage.SUBMIT_KEY, modifiers: [] }, appeared, multiLine = false }) {
    if (!multiLine && /[\r\n]/.test(text)) return ReplyPage._failed(ReplyPage.MULTI_LINE);
    const contents = this._webContents();
    if (!contents) return ReplyPage._failed('The tab could not take typing.');
    if (!await this.call(focusBox, composer)) return ReplyPage._failed('The message box was not found.');
    await this._keys.trustedClearField(contents);
    if (await this.call(readBox, composer) !== '') return ReplyPage._failed('The message box already held text that could not be cleared; nothing was typed.');
    await this._keys.trustedType(contents, text);
    if (await this.call(readBox, composer) !== ReplyPage.normalize(text)) {
      await this._keys.trustedClearField(contents);
      return ReplyPage._failed('The message box did not hold exactly the text after typing; it was cleared and nothing was sent.');
    }
    await this._keys.trustedKey(contents, submit.key, submit.modifiers || []);
    if (!await this.waitUntil(ReplyPage.APPEAR_MS, appeared, text)) return ReplyPage._failed('The message was submitted but did not show in the conversation; check it by hand before anything is sent again.');
    return { ok: true, error: '' };
  }

  static normalize(text) {
    return String(text).replace(/\u00a0/g, ' ').trim();
  }

  _webContents() {
    const manager = typeof this._browser.getTabManager === 'function' ? this._browser.getTabManager() : null;
    const views = manager && manager.tabViewManager;
    const contents = views && typeof views.getWebContents === 'function' ? views.getWebContents(this._tabId) : null;
    return contents && !(typeof contents.isDestroyed === 'function' && contents.isDestroyed()) ? contents : null;
  }

  static _failed(error) {
    return { ok: false, error };
  }
}

module.exports = ReplyPage;
