const BrowserChannelAdapter = require('./BrowserChannelAdapter');
const ReplyChannel = require('../models/ReplyChannel');
const GmailMailbox = require('../../snapshot/GmailMailbox');

function composeIsFor(address, subject) {
  const wanted = String(address).trim().toLowerCase();
  const chips = [...document.querySelectorAll('[email], [data-hovercard-id], input[name="to"]')];
  const addressed = chips.some((chip) => [chip.getAttribute('email'), chip.getAttribute('data-hovercard-id'), chip.value].some((value) => String(value || '').trim().toLowerCase() === wanted));
  const subjectBox = document.querySelector('input[name="subjectbox"]');
  return addressed && !!subjectBox && subjectBox.value.trim() === String(subject).trim();
}

function gmailSaidSent() {
  return [...document.querySelectorAll('[role="alert"], .bAq')].some((notice) => /message sent/i.test(String(notice.textContent || '')));
}

class MailboxAdapter extends BrowserChannelAdapter {
  static HOSTS = ['mail.google.com'];
  static EDITOR = 'div[aria-label="Message Body"][contenteditable="true"]';
  static SEND = { key: 'Return', modifiers: ['control'] };
  static MAX_SUBJECT = 80;

  constructor({ channels, ...browserParts }) {
    super(browserParts);
    this._channels = channels;
  }

  get channel() {
    return ReplyChannel.EMAIL;
  }

  canReach({ contactId } = {}) {
    return !!(this._hasBrowser() && this._channels.addresses(contactId).length && this._mailbox());
  }

  async send({ contactId, text, item = null }) {
    const address = this._channels.addresses(contactId)[0];
    const mailbox = this._mailbox();
    if (!address || !mailbox) return BrowserChannelAdapter.failed('There is no address for this person, or not exactly one signed-in Gmail mailbox to write from.');
    const subject = MailboxAdapter.subjectOf(text);
    const url = MailboxAdapter.composeAddress(mailbox.account, address, subject);
    const outcome = await this._inHiddenTab({ url, partition: mailbox.partition, ready: MailboxAdapter.EDITOR }, (page) => this._deliver(page, { address, subject, text }));
    return BrowserChannelAdapter.posted(outcome, item);
  }

  static composeAddress(account, address, subject) {
    return `https://mail.google.com/mail/u/${account}/?view=cm&fs=1&tf=1&to=${encodeURIComponent(address)}&su=${encodeURIComponent(subject)}`;
  }

  static subjectOf(text) {
    const first = String(text).split(/(?<=[.!?])\s/)[0].trim();
    return first.length > MailboxAdapter.MAX_SUBJECT ? `${first.slice(0, MailboxAdapter.MAX_SUBJECT - 3).trim()}...` : first;
  }

  async _deliver(page, { address, subject, text }) {
    if (!await page.waitFor(MailboxAdapter.EDITOR)) return BrowserChannelAdapter.failed('Gmail did not open a new mail.');
    if (await page.call(composeIsFor, address, subject) !== true) return BrowserChannelAdapter.failed('The new mail was not addressed to this person with the subject; nothing was typed.');
    return page.post({ composer: MailboxAdapter.EDITOR, text, submit: MailboxAdapter.SEND, appeared: gmailSaidSent });
  }

  _mailbox() {
    const tabs = this._tabs.persisted().filter((tab) => MailboxAdapter.HOSTS.includes(tab.host));
    if (tabs.length !== 1) return null;
    const account = (String(tabs[0].url).match(GmailMailbox.ACCOUNT) || [])[1];
    return account === undefined ? null : { account, partition: tabs[0].partition };
  }
}

module.exports = MailboxAdapter;
