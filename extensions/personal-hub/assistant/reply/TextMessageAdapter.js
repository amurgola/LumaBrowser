const BrowserChannelAdapter = require('./BrowserChannelAdapter');
const ReplyChannel = require('../models/ReplyChannel');

function openMessagesConversation(names) {
  const key = (text) => {
    const value = String(text || '').trim().toLowerCase();
    const digits = value.replace(/\D/g, '');
    return /^\+?[\d\s().-]+$/.test(value) && digits.length >= 7 ? digits : value.replace(/\s+/g, ' ');
  };
  const wanted = names.map(key);
  const rows = [...document.querySelectorAll('mws-conversation-list-item')];
  for (const row of rows) {
    const name = row.querySelector('[data-e2e-conversation-name], .name');
    const shown = name ? String(name.textContent || '').trim() : '';
    if (!shown || !wanted.includes(key(shown))) continue;
    const link = row.querySelector('a[href*="/conversations/"]') || row;
    link.click();
    return shown;
  }
  return '';
}

function messagesShows(name) {
  const header = document.querySelector('[data-e2e-conversation-header-name], mws-conversation-header .title');
  const shown = header ? String(header.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase() : '';
  return shown === String(name).replace(/\s+/g, ' ').trim().toLowerCase() && !!document.querySelector('mws-message-compose textarea, textarea[data-e2e-message-input-box]');
}

function messagesHasText(text) {
  const wanted = String(text).replace(/\s+/g, ' ').trim();
  const parts = [...document.querySelectorAll('mws-text-message-part, mws-message-part-content .text-msg')].slice(-10);
  return parts.some((part) => String(part.textContent || '').replace(/\s+/g, ' ').trim() === wanted);
}

class TextMessageAdapter extends BrowserChannelAdapter {
  static HOSTS = ['messages.google.com'];
  static COMPOSER = 'mws-message-compose textarea, textarea[data-e2e-message-input-box]';
  static OPEN_MS = 10000;

  constructor({ channels, ...browserParts }) {
    super(browserParts);
    this._channels = channels;
  }

  get channel() {
    return ReplyChannel.TEXT;
  }

  canReach({ contactId } = {}) {
    return !!(this._hasBrowser() && this._channels.textNames(contactId).length && this._messagesTab());
  }

  async send({ contactId, text, item = null }) {
    const names = this._channels.textNames(contactId);
    const tab = this._messagesTab();
    if (!names.length || !tab) return BrowserChannelAdapter.failed('There is no hidden Google Messages tab, or no name or number to text this person at.');
    const outcome = await this._deliver(this._page(tab.tabId), { names, text });
    return BrowserChannelAdapter.posted(outcome, item);
  }

  async _deliver(page, { names, text }) {
    let opened = '';
    try { opened = await page.call(openMessagesConversation, names); } catch (_) { opened = ''; }
    if (!opened) return BrowserChannelAdapter.failed('Messages lists no conversation with this person; a text goes only to a conversation that already exists.');
    if (!await page.waitUntil(TextMessageAdapter.OPEN_MS, messagesShows, opened)) return BrowserChannelAdapter.failed('The conversation that opened is not this person; nothing was typed.');
    return page.post({ composer: TextMessageAdapter.COMPOSER, text, appeared: messagesHasText });
  }

  _messagesTab() {
    const tabs = this._tabs.persisted().filter((tab) => TextMessageAdapter.HOSTS.includes(tab.host));
    if (tabs.length !== 1) return null;
    return tabs[0].hidden && !tabs[0].active ? tabs[0] : null;
  }
}

module.exports = TextMessageAdapter;
