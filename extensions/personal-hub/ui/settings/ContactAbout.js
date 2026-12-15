import ContactProfileForm from './ContactProfileForm.js';

export default class ContactAbout {
  constructor(host) {
    this._host = host;
    this._form = null;
    this._drawn = '';
  }

  mount(host, contact, kinds, contexts = [], typed = null) {
    const kept = typed || this.unsaved(host, contact.id);
    if (!this._form || this._form.host !== host) this._form = new ContactProfileForm(this._actions()).mount(host);
    this._form.show(contact, kinds, contexts);
    this._drawn = JSON.stringify(this._form.read());
    if (kept) this._form.restore(kept);
    return this._showPriority(this._form);
  }

  unsaved(host, contactId) {
    const form = this._form;
    if (!form || form.host !== host || form.contactId !== contactId) return null;
    return JSON.stringify(form.read()) === this._drawn ? null : form.capture();
  }


  _actions() {
    return {
      save: () => this._host.act(() => this._save(), 'Saved.'),
      learn: () => this._learn(),
      answer: (suggestionId, accept) => this._answer(suggestionId, accept),
      priority: (isPriority) => this._setPriority(this._form, isPriority),
    };
  }

  async _save() {
    const typed = this._form.read();
    await this._host.call('saveContactProfile', this._form.contactId, typed);
    this._drawn = JSON.stringify(typed);
  }

  async _keepTyped() {
    if (JSON.stringify(this._form.read()) !== this._drawn) await this._save();
  }

  async _learn() {
    const form = this._form;
    form.setLearning(true);
    let message = '';
    await this._host.act(async () => {
      await this._keepTyped();
      message = ContactAbout._learned(await this._host.call('learnContact', form.contactId));
    });
    if (message) this._host.notify(message, true);
    form.setLearning(false);
  }

  static _learned({ read = 0, added = 0 } = {}) {
    if (!read) return 'Nothing this contact sent is in the log yet.';
    return added ? `${added} suggestion${added === 1 ? '' : 's'} to look at.` : 'Nothing new to suggest from their messages.';
  }

  _answer(suggestionId, accept) {
    const contactId = this._form.contactId;
    return this._host.act(async () => {
      await this._keepTyped();
      await this._host.call('resolveContactSuggestion', contactId, suggestionId, accept);
    }, accept ? 'Added to what is known.' : 'Dismissed.');
  }

  async _showPriority(form) {
    let contact = null;
    try { contact = await this._assistant('ContactPriorityService.get', [form.contactId]); } catch (_) { contact = null; }
    if (form === this._form) form.showPriority(contact && contact.id ? contact : null);
  }

  async _setPriority(form, isPriority) {
    const contactId = form.contactId;
    try {
      let contact = await this._assistant('ContactPriorityService.setByUser', [contactId, isPriority]);
      if (isPriority === null) contact = await this._assistant('ContactPriorityService.infer', [contactId]);
      if (form === this._form) form.showPriority(contact);
    } catch (err) {
      this._host.notify((err && err.message) || String(err), false);
      await this._showPriority(form);
    }
  }

  async _assistant(method, args) {
    const reply = await this._host.call('assistant', method, args);
    return reply && typeof reply === 'object' && 'result' in reply ? reply.result : reply;
  }
}
