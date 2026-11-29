import ContactProfileForm from './ContactProfileForm.js';

export default class ContactAbout {
  static READING = 'Reading what they sent you...';
  static ACTIONS = ['kind', 'add-detail', 'remove-detail', 'save-profile', 'learn', 'accept-suggestion', 'dismiss-suggestion'];

  constructor(host) {
    this._host = host;
    this._drawn = '';
  }

  html(contact, kinds, contexts = []) {
    return ContactProfileForm.html(contact, kinds, contexts);
  }

  unsaved(form, contactId) {
    if (!form || form.dataset.profile !== contactId) return null;
    return JSON.stringify(ContactProfileForm.read(form)) === this._drawn ? null : ContactProfileForm.capture(form);
  }

  drawn(form, typed, kinds) {
    this._drawn = form ? JSON.stringify(ContactProfileForm.read(form)) : '';
    if (form && typed) ContactProfileForm.restore(form, typed, kinds);
  }

  handles(action) {
    return ContactAbout.ACTIONS.includes(action);
  }

  press(button, contactId, form, kinds) {
    switch (button.dataset.action) {
      case 'kind': return ContactProfileForm.setKind(form, button.dataset.kind, kinds);
      case 'add-detail': return ContactProfileForm.addDetail(form);
      case 'remove-detail': return button.closest('[data-detail]').remove();
      case 'save-profile': return this._host.act(() => this._save(contactId, form), 'Saved.');
      case 'learn': return this._learn(contactId, form, button);
      case 'accept-suggestion': return this._answer(contactId, form, button, true);
      case 'dismiss-suggestion': return this._answer(contactId, form, button, false);
      default: return undefined;
    }
  }

  async _save(contactId, form) {
    const typed = ContactProfileForm.read(form);
    await this._host.call('saveContactProfile', contactId, typed);
    this._drawn = JSON.stringify(typed);
  }

  async _keepTyped(contactId, form) {
    if (JSON.stringify(ContactProfileForm.read(form)) !== this._drawn) await this._save(contactId, form);
  }

  async _learn(contactId, form, button) {
    const label = button.textContent;
    button.disabled = true;
    button.textContent = ContactAbout.READING;
    let message = '';
    await this._host.act(async () => {
      await this._keepTyped(contactId, form);
      message = ContactAbout._learned(await this._host.call('learnContact', contactId));
    });
    if (message) this._host.notify(message, true);
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = label;
    }
  }

  static _learned({ read = 0, added = 0 } = {}) {
    if (!read) return 'Nothing this contact sent is in the log yet.';
    return added ? `${added} suggestion${added === 1 ? '' : 's'} to look at.` : 'Nothing new to suggest from their messages.';
  }

  _answer(contactId, form, button, accept) {
    const suggestionId = button.closest('[data-suggestion]').dataset.suggestion;
    return this._host.act(async () => {
      await this._keepTyped(contactId, form);
      await this._host.call('resolveContactSuggestion', contactId, suggestionId, accept);
    }, accept ? 'Added to what is known.' : 'Dismissed.');
  }
}
