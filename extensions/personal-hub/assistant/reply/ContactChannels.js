const IdentityKey = require('../../contacts/IdentityKey');
const ReplyChannel = require('../models/ReplyChannel');

class ContactChannels {
  static MESSAGES_APP = 'messages';
  static MIN_PHONE_DIGITS = 7;
  static PHONE = /^\+?[\d\s().-]+$/;

  constructor({ contacts }) {
    this._contacts = contacts;
  }

  available(contactId) {
    const found = [{ channel: ReplyChannel.SAME_THREAD, via: '' }];
    const address = this.addresses(contactId)[0];
    if (address) found.push({ channel: ReplyChannel.EMAIL, via: address });
    const texted = this.textNames(contactId)[0];
    if (texted) found.push({ channel: ReplyChannel.TEXT, via: texted });
    return found;
  }

  everSeen(contactId) {
    return this._identities(contactId).length > 0;
  }

  addresses(contactId) {
    return ContactChannels._unique(this._identities(contactId).filter((identity) => IdentityKey.isAddress(identity.handle)).map((identity) => identity.handle.toLowerCase()));
  }

  textNames(contactId) {
    const identities = this._identities(contactId);
    const onMessages = identities.filter((identity) => identity.app === ContactChannels.MESSAGES_APP).map((identity) => identity.display || identity.handle);
    const numbers = identities.map((identity) => identity.handle).filter((handle) => ContactChannels.isPhone(handle));
    return ContactChannels._unique([...onMessages, ...numbers].map((name) => String(name || '').trim()).filter(Boolean));
  }

  static isPhone(handle) {
    const text = String(handle || '').trim();
    return ContactChannels.PHONE.test(text) && text.replace(/\D/g, '').length >= ContactChannels.MIN_PHONE_DIGITS;
  }

  _identities(contactId) {
    let contact = null;
    try { contact = contactId ? this._contacts.get(contactId) : null; } catch (_) { contact = null; }
    const identities = (contact && Array.isArray(contact.identities)) ? contact.identities : [];
    return [...identities].sort((a, b) => String(b.lastAt || '').localeCompare(String(a.lastAt || '')));
  }

  static _unique(values) {
    return [...new Set(values)];
  }
}

module.exports = ContactChannels;
