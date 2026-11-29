import Dom from '../../dom/Dom.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class TuneDialog {
  static OUTLINE_CLASS = 'cm-setting-hl';

  constructor() {
    this._busy = false;
    this._back = null;
  }

  _inheritText() { return 'Inherit'; }

  _save() {}

  _onAct() {}

  _show(root, cardHtml) {
    const back = Dom.el('div', 'cm-modal-back');
    const card = Dom.el('div', 'cm-modal cm-tune');
    card.innerHTML = cardHtml;
    back.appendChild(card);
    for (const el of card.querySelectorAll('[data-field]')) el.addEventListener('input', () => this._markRow(el));
    this._back = back;
    root.appendChild(back);
    this._arm();
    return card;
  }

  _outline(fieldId) {
    const el = this._back && this._back.querySelector('[data-field="' + fieldId + '"]');
    if (!el) return;
    const row = el.closest('.cm-tune-row');
    row.classList.add(TuneDialog.OUTLINE_CLASS);
    el.addEventListener('input', () => row.classList.remove(TuneDialog.OUTLINE_CLASS), { once: true });
    if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'center' });
    el.focus();
    if (typeof el.select === 'function') el.select();
  }

  _rowHtml(field, value) {
    const esc = HtmlEscaper.escape;
    const set = value !== undefined && value !== null;
    const hint = field.hint ? ' title="' + esc(field.hint) + '"' : '';
    return '<div class="cm-tune-row' + (set ? ' set' : '') + '"' + hint + '>'
      + '<label class="cm-tune-label" for="cm-tune-' + field.id + '">' + esc(field.label) + '</label>'
      + this._controlHtml(field, value, set)
      + (field.suffix ? '<span class="cm-tune-suffix">' + esc(field.suffix) + '</span>' : '')
      + '</div>';
  }

  _controlHtml(field, value, set) {
    const esc = HtmlEscaper.escape;
    const id = 'cm-tune-' + field.id;
    if (field.kind === 'select') {
      return '<select id="' + id + '" class="cm-modal-input" data-field="' + field.id + '">'
        + '<option value="">' + esc(this._inheritText(field)) + '</option>'
        + field.options.map((o) => '<option value="' + esc(o.id) + '"' + (o.id === value ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('')
        + '</select>';
    }
    if (field.kind === 'text') {
      return '<input id="' + id + '" class="cm-modal-input" type="text" data-field="' + field.id + '" spellcheck="false"'
        + ' placeholder="' + esc(this._inheritText(field)) + '" value="' + (set ? esc(String(value)) : '') + '" />';
    }
    return '<input id="' + id + '" class="cm-modal-input" type="number" data-field="' + field.id + '"'
      + ' min="' + field.min + '"' + (field.max != null ? ' max="' + field.max + '"' : '') + ' step="' + field.step + '"'
      + ' placeholder="' + esc(this._inheritText(field)) + '" value="' + (set ? esc(String(value)) : '') + '" />';
  }

  _markRow(el) {
    el.closest('.cm-tune-row').classList.toggle('set', String(el.value).trim() !== '');
  }

  _arm() {
    this._onKey = (ev) => {
      if (this._busy) return;
      if (ev.key === 'Escape') { ev.preventDefault(); this._close(); }
      else if (ev.key === 'Enter' && ev.target.tagName !== 'SELECT') { ev.preventDefault(); this._save(); }
    };
    document.addEventListener('keydown', this._onKey, true);
    this._back.addEventListener('click', (ev) => this._onClick(ev));
  }

  _onClick(ev) {
    if (ev.target === this._back) { this._close(); return; }
    const act = ev.target.closest('[data-act]');
    if (!act) return;
    const action = act.dataset.act;
    if (action === 'cancel') this._close();
    else if (action === 'save') this._save();
    else this._onAct(action);
  }

  _formOverrides(fields) {
    const out = {};
    for (const f of fields) {
      const el = this._back.querySelector('[data-field="' + f.id + '"]');
      const raw = el ? String(el.value).trim() : '';
      if (raw === '') continue;
      out[f.id] = f.kind === 'number' ? Number(raw) : raw;
    }
    return out;
  }

  async _nested(open) {
    this._busy = true;
    try { return await open(); } finally { this._busy = false; }
  }

  _showError(message) {
    let el = this._back && this._back.querySelector('.cm-tune-error');
    if (!el) {
      el = Dom.el('div', 'cm-tune-error');
      this._back.querySelector('.cm-modal-actions').before(el);
    }
    el.textContent = message || 'Could not save.';
  }

  _close() {
    if (this._onKey) document.removeEventListener('keydown', this._onKey, true);
    this._onKey = null;
    if (this._back) this._back.remove();
    this._back = null;
  }
}
