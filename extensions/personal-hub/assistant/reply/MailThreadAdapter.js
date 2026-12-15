const BrowserChannelAdapter = require('./BrowserChannelAdapter');
const ReplyChannel = require('../models/ReplyChannel');
const GmailMailbox = require('../../snapshot/GmailMailbox');
const ConversationLocator = require('../../snapshot/ConversationLocator');
const IdentityKey = require('../../contacts/IdentityKey');

function gmailThreadIs(subject, sender) {
  const clean = (text) => String(text || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const heading = document.querySelector('div[role="main"] h2.hP');
  if (!heading || clean(heading.textContent) !== clean(subject)) return false;
  const wanted = clean(sender);
  return [...document.querySelectorAll('div[role="main"] .gD')].some((from) => clean(from.getAttribute('email')) === wanted || clean(from.textContent) === wanted);
}

function pressGmailReply() {
  const button = document.querySelector('div[role="main"] [role="button"][data-tooltip="Reply"], div[role="main"] .ams.bkH');
  if (!button) return false;
  button.click();
  return true;
}

function gmailReplyIsTo(sender) {
  const box = document.querySelector('div[role="main"] div[aria-label="Message Body"][contenteditable="true"]');
  const form = box ? (box.closest('form') || box.closest('[role="region"]') || box.closest('table')) : null;
  if (!form) return false;
  const wanted = String(sender).trim().toLowerCase();
  return [...form.querySelectorAll('[email], [data-hovercard-id]')].some((chip) => [chip.getAttribute('email'), chip.getAttribute('data-hovercard-id')].some((value) => String(value || '').trim().toLowerCase() === wanted));
}

function gmailThreadHas(text) {
  const wanted = String(text).replace(/\s+/g, ' ').trim();
  return [...document.querySelectorAll('div[role="main"] .a3s')].some((body) => String(body.innerText || body.textContent || '').replace(/\s+/g, ' ').trim().startsWith(wanted));
}

class MailThreadAdapter extends BrowserChannelAdapter {
  static APP = 'gmail';
  static EDITOR = 'div[role="main"] div[aria-label="Message Body"][contenteditable="true"]';
  static SEND = { key: 'Return', modifiers: ['control'] };

  constructor({ locator, feedItem, ...browserParts }) {
    super(browserParts);
    this._locator = locator;
    this._feedItem = feedItem;
  }

  get channel() {
    return ReplyChannel.SAME_THREAD;
  }

  canReach({ item = null } = {}) {
    return !!this._where(item);
  }

  async send({ text, item = null }) {
    const where = this._where(item);
    if (!where) return BrowserChannelAdapter.failed('This mail could not be found in a signed-in Gmail mailbox.');
    const sender = MailThreadAdapter._sender(item, where.feed);
    const outcome = await this._inHiddenTab({ url: where.url, partition: where.partition, ready: GmailMailbox.LIST }, (page) => this._deliver(page, { subject: where.feed.title, sender, text }));
    return BrowserChannelAdapter.posted(outcome, item);
  }

  async _deliver(page, { subject, sender, text }) {
    if (!await GmailMailbox.open(page)) return BrowserChannelAdapter.failed('The mail was not found in the mailbox.');
    if (await page.call(gmailThreadIs, subject, sender) !== true) return BrowserChannelAdapter.failed('The thread that opened is not this mail from this person; nothing was typed.');
    if (await page.call(pressGmailReply) !== true) return BrowserChannelAdapter.failed('The thread has no Reply button.');
    if (!await page.waitFor(MailThreadAdapter.EDITOR)) return BrowserChannelAdapter.failed('The reply box did not open.');
    if (IdentityKey.isAddress(sender) && await page.call(gmailReplyIsTo, sender) !== true) return BrowserChannelAdapter.failed('The reply was not addressed to the sender; nothing was typed.');
    return page.post({ composer: MailThreadAdapter.EDITOR, text, submit: MailThreadAdapter.SEND, appeared: gmailThreadHas });
  }

  _where(item) {
    if (!item || item.channel !== MailThreadAdapter.APP || !item.threadId || !this._hasBrowser()) return null;
    let feed = null;
    try { feed = this._feedItem(item.threadId); } catch (_) { feed = null; }
    if (!feed || feed.app !== MailThreadAdapter.APP || !feed.title) return null;
    const tab = this._locator.tabFor(feed);
    const url = GmailMailbox.searchAddress(feed, tab);
    return url ? { feed, url, partition: ConversationLocator.partitionOf(feed, tab) } : null;
  }

  static _sender(item, feed) {
    if (IdentityKey.isAddress(item.senderHandle)) return item.senderHandle;
    return item.senderName || (feed.lastNotification && feed.lastNotification.sender) || '';
  }
}

module.exports = MailThreadAdapter;
