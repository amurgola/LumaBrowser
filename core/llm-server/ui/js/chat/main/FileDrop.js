import ChatIcons from '../ChatIcons.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class FileDrop {
  static VEIL = '<div class="cm-drop-veil" res-style="dropping ? \'is-on\' : \'\'"></div>';

  static VEIL_CARD = '<div class="cm-drop-card">' + ChatIcons.paperclip + '<span>Drop to attach</span></div>';

  constructor(ctx) {
    this._ctx = ctx;
    this._depth = 0;
    this._veil = null;
  }

  install() {
    const { api, root, els } = this._ctx;
    if (!api.readDroppedAttachments) return;
    els.content.insertAdjacentHTML('beforeend', FileDrop.VEIL);
    this._veil = new ResonantView({ markup: FileDrop.VEIL_CARD, state: { dropping: false } }).mount(els.content.lastElementChild);
    root.addEventListener('dragenter', (e) => this._onEnter(e));
    root.addEventListener('dragleave', (e) => this._onLeave(e));
    root.addEventListener('dragover', (e) => this._onOver(e));
    root.addEventListener('drop', (e) => this._onDrop(e));
    window.addEventListener('dragend', () => this._reset());
    window.addEventListener('blur', () => this._reset());
  }

  static hasFiles(e) {
    return !!(e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files'));
  }

  _setVeil(on) {
    this._veil.set({ dropping: on }).flush();
  }

  _reset() {
    this._depth = 0;
    this._setVeil(false);
  }

  _onEnter(e) {
    if (!FileDrop.hasFiles(e)) return;
    this._depth++;
    this._setVeil(true);
  }

  _onLeave(e) {
    if (!FileDrop.hasFiles(e)) return;
    this._depth = Math.max(0, this._depth - 1);
    if (!this._depth) this._setVeil(false);
  }

  _onOver(e) {
    if (!FileDrop.hasFiles(e) || e.defaultPrevented) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }

  async _onDrop(e) {
    if (!FileDrop.hasFiles(e)) return;
    this._reset();
    if (e.defaultPrevented) return;
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files || []);
    if (!dropped.length) return;
    try {
      const r = await this._ctx.api.readDroppedAttachments(dropped);
      if (r && r.success && Array.isArray(r.files) && r.files.length) {
        this._ctx.attachments.add(r.files);
        this._ctx.composer.focus();
      }
    } catch (_) {}
  }
}
