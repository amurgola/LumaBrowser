import Dom from '../../dom/Dom.js';
import ResonantView from '../../resonant/ResonantView.js';
import FieldForm from '../../forms/FieldForm.js';

export default class TuneDialog {
  static CARD = '<div class="cm-modal-back" res-onclick="res.backdrop"><div class="cm-modal cm-tune">'
    + '<div class="cm-modal-title"><span res="title"></span> <span class="cm-tune-model" res="model" res-display="model"></span></div>'
    + '<input class="cm-modal-input cm-tune-name" data-tune-name maxlength="60" aria-label="Profile name" res="profileName" res-display="isProfile" />'
    + '<p class="cm-tune-intro"><span res="introLead"></span><b res="introBold" res-display="introBold"></b><span res="introTail"></span></p>'
    + '<div class="cm-tune-form"></div>'
    + '<div class="cm-tune-error" res="error" res-display="error"></div>'
    + '<div class="cm-modal-actions">'
    + '<button class="cm-modal-btn cm-tune-left" res="leftLabel" res-display="leftAct" res-attr="{ \'data-act\': leftAct || null, title: leftTitle || null }" res-onclick="res.left"></button>'
    + '<button class="cm-modal-btn" data-act="cancel" res-onclick="res.cancel">Cancel</button>'
    + '<button class="cm-modal-btn primary" data-act="save" res-onclick="res.save">Save</button>'
    + '</div></div></div>';

  constructor() {
    this._busy = false;
    this._host = null;
    this._card = null;
    this._form = null;
  }

  _inheritText() { return 'Inherit'; }

  _save() {}

  _onAct() {}

  async _showCard(root, card) {
    this._host = Dom.el('div');
    root.appendChild(this._host);
    this._card = this._mountCard(card);
    this._form = this._mountForm(card.sections);
    this._armKeys();
    await Promise.all([this._card.settled(), this._form.settled()]);
  }

  async _outline(fieldId) {
    if (this._form) await this._outlineRow(fieldId);
  }

  _formOverrides(fields) {
    const values = this._form ? this._form.values() : {};
    const out = {};
    for (const f of fields) {
      const raw = String(values[f.id] ?? '').trim();
      if (raw === '') continue;
      out[f.id] = f.kind === 'number' ? Number(raw) : raw;
    }
    return out;
  }

  _fieldValue(fieldId) {
    const row = this._form && this._form.rowByRef(fieldId);
    return row ? row.value : undefined;
  }

  async _nested(open) {
    this._busy = true;
    try { return await open(); } finally { this._busy = false; }
  }

  _showError(message) {
    if (this._card) this._card.state.error = message || 'Could not save.';
  }

  _close() {
    if (this._onKey) document.removeEventListener('keydown', this._onKey, true);
    this._onKey = null;
    if (this._card) this._card.unmount();
    if (this._host) this._host.remove();
    this._card = null;
    this._form = null;
    this._host = null;
  }

  _mountCard(card) {
    const intro = card.intro || {};
    return new ResonantView({
      markup: TuneDialog.CARD,
      state: {
        title: card.title || '',
        model: card.model || '',
        isProfile: card.isProfile === true,
        profileName: card.profileName || '',
        introLead: intro.lead || '',
        introBold: intro.bold || '',
        introTail: intro.tail || '',
        error: '',
        leftAct: card.left ? card.left.act : '',
        leftLabel: card.left ? card.left.label : '',
        leftTitle: card.left ? card.left.title || '' : '',
      },
      handlers: {
        backdrop: (_item, event) => { if (event.target === event.currentTarget) this._close(); },
        left: () => this._onAct(this._card.state.leftAct),
        cancel: () => this._close(),
        save: () => this._save(),
      },
    }).mount(this._host);
  }

  _mountForm(sections) {
    const fields = (sections || []).map((section, index) => ({
      key: 'section-' + index,
      type: 'section',
      label: section.label || '',
      help: section.help || '',
      note: section.note || '',
      fields: section.fields.map(({ field, value }) => this._formField(field, value)),
    }));
    return new FieldForm({ fields, idPrefix: 'cm-tune', family: 'tune' }).mount(this._host.querySelector('.cm-tune-form'));
  }

  _formField(field, value) {
    const set = value !== undefined && value !== null;
    const isSelect = field.kind === 'select';
    return {
      key: field.id,
      ref: field.id,
      type: isSelect ? 'select' : field.kind === 'text' ? 'text' : 'number',
      label: field.label,
      hint: field.hint || '',
      suffix: field.suffix || '',
      min: field.min,
      max: field.max,
      step: field.step,
      placeholder: isSelect ? '' : field.placeholder || this._inheritText(field),
      options: isSelect ? [{ value: '', label: this._inheritText(field) }, ...field.options.map((o) => ({ value: o.id, label: o.label }))] : undefined,
      value: set ? value : '',
    };
  }

  async _outlineRow(fieldId) {
    const row = this._form.rowByRef(fieldId);
    if (!row) return;
    row.outlined = true;
    await this._form.settled();
    const el = this._host && this._host.querySelector('[data-field="' + fieldId + '"]');
    if (el) TuneDialog._focus(el);
  }

  static _focus(el) {
    if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'center' });
    el.focus();
    if (typeof el.select === 'function') el.select();
  }

  _armKeys() {
    this._onKey = (ev) => {
      if (this._busy) return;
      if (ev.key === 'Escape') { ev.preventDefault(); this._close(); }
      else if (ev.key === 'Enter' && ev.target.tagName !== 'SELECT') { ev.preventDefault(); this._save(); }
    };
    document.addEventListener('keydown', this._onKey, true);
  }
}
