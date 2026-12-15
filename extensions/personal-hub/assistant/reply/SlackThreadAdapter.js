const BrowserChannelAdapter = require('./BrowserChannelAdapter');
const ReplyChannel = require('../models/ReplyChannel');
const NotificationClassifier = require('../../inbox/NotificationClassifier');

function slackShows(id, name) {
  const path = String(location.pathname || '').replace(/\/+$/, '');
  if (!path.endsWith(`/${id}`)) return false;
  const box = document.querySelector('[data-qa="message_input"] [contenteditable="true"]');
  const label = box ? String(box.getAttribute('aria-label') || '') : '';
  return label.toLowerCase().includes(String(name).toLowerCase());
}

function slackHasMessage(text) {
  const wanted = String(text).replace(/\s+/g, ' ').trim();
  const shown = [...document.querySelectorAll('[data-qa="message-text"]')].slice(-10);
  return shown.some((message) => String(message.innerText || message.textContent || '').replace(/\s+/g, ' ').trim() === wanted);
}

class SlackThreadAdapter extends BrowserChannelAdapter {
  static APP = 'slack';
  static COMPOSER = '[data-qa="message_input"] [contenteditable="true"]';
  static DIRECT = /^D[A-Z0-9]{6,}$/;
  static NOT_DIRECT = 'Only a direct message is answered on Slack, and this conversation was not found as one.';
  static WRONG_PLACE = 'The hidden tab did not show the direct message with this person; nothing was typed.';

  constructor({ locator, feedItem, ...browserParts }) {
    super(browserParts);
    this._locator = locator;
    this._feedItem = feedItem;
  }

  get channel() {
    return ReplyChannel.SAME_THREAD;
  }

  canReach({ item = null } = {}) {
    return !!this._direct(item);
  }

  async send({ text, item = null }) {
    const feed = this._direct(item);
    if (!feed) return BrowserChannelAdapter.failed(SlackThreadAdapter.NOT_DIRECT);
    const where = await this._locator.locate(feed);
    const id = SlackThreadAdapter.conversationId(where.url);
    if (!id) return BrowserChannelAdapter.failed(SlackThreadAdapter.NOT_DIRECT);
    const name = SlackThreadAdapter._nameOf(feed);
    const outcome = await this._inHiddenTab({ url: where.url, partition: where.partition, ready: SlackThreadAdapter.COMPOSER }, (page) => this._deliver(page, { id, name, text }));
    return BrowserChannelAdapter.posted(outcome, item);
  }

  static conversationId(url) {
    const last = String(url || '').replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop();
    return SlackThreadAdapter.DIRECT.test(last) ? last : null;
  }

  async _deliver(page, { id, name, text }) {
    if (!await page.waitFor(SlackThreadAdapter.COMPOSER)) return BrowserChannelAdapter.failed('The Slack message box did not appear.');
    if (await page.call(slackShows, id, name) !== true) return BrowserChannelAdapter.failed(SlackThreadAdapter.WRONG_PLACE);
    return page.post({ composer: SlackThreadAdapter.COMPOSER, text, appeared: slackHasMessage });
  }

  _direct(item) {
    if (!item || item.channel !== SlackThreadAdapter.APP || !item.threadId || !this._hasBrowser()) return null;
    let feed = null;
    try { feed = this._feedItem(item.threadId); } catch (_) { feed = null; }
    if (!feed || feed.app !== SlackThreadAdapter.APP || !feed.lastNotification) return null;
    if (!NotificationClassifier.slackConversation(feed.lastNotification.title).direct) return null;
    return this._locator.tabFor(feed) ? feed : null;
  }

  static _nameOf(feed) {
    return NotificationClassifier.slackConversation(feed.lastNotification.title).name;
  }
}

module.exports = SlackThreadAdapter;
