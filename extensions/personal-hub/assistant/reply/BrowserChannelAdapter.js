const ChannelAdapter = require('./ChannelAdapter');
const ReplyPage = require('./ReplyPage');
const HiddenTab = require('../../snapshot/HiddenTab');

class BrowserChannelAdapter extends ChannelAdapter {
  static NO_TAB = 'The conversation could not be opened in a hidden tab of the signed-in session; nothing was sent.';
  static NO_BROWSER = 'The browser is not available.';

  constructor({ browser = null, tabs, sleep = undefined, keys = undefined }) {
    super();
    this._browser = browser;
    this._tabs = tabs;
    this._sleep = sleep;
    this._keys = keys;
  }

  _hasBrowser() {
    return !!(this._browser && typeof this._browser.createTab === 'function');
  }

  _page(tabId) {
    const options = { browser: this._browser, tabs: this._tabs, tabId };
    if (this._sleep) options.sleep = this._sleep;
    if (this._keys) options.keys = this._keys;
    return new ReplyPage(options);
  }

  async _inHiddenTab({ url, partition, ready = null }, work) {
    if (!this._hasBrowser()) return BrowserChannelAdapter.failed(BrowserChannelAdapter.NO_BROWSER);
    const outcome = await HiddenTab.use(this._browser, { url, partition, ready }, (tabId) => work(this._page(tabId)));
    return outcome || BrowserChannelAdapter.failed(BrowserChannelAdapter.NO_TAB);
  }

  static failed(error) {
    return { ok: false, error, threadId: null };
  }

  static posted(outcome, item) {
    return outcome.ok ? { ok: true, error: '', threadId: (item && item.threadId) || null } : BrowserChannelAdapter.failed(outcome.error);
  }
}

module.exports = BrowserChannelAdapter;
