import Clipboard from '../../dom/Clipboard.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class CodeBlockBar {
  static COPY_LABEL = 'Copy';
  static FLASH_MS = 1400;

  static HOST = '<div class="cm-codebar" res-attr="{ hidden: !barShown, style: barPosition }" res-onmouseleave="res.leave"></div>';

  static MARKUP = '<button type="button" data-cb="copy" res="copyLabel" res-onclick="res.copy"></button>'
    + '<button type="button" data-cb="insert" title="Insert at the caret in the editor" res-attr="{ hidden: !insertShown }" '
    + 'res-onclick="res.insert">Insert</button>';

  constructor(ctx) {
    this._ctx = ctx;
    this._view = null;
    this._host = null;
    this._pre = null;
    this._flashTimer = 0;
  }

  install() {
    document.body.insertAdjacentHTML('beforeend', CodeBlockBar.HOST);
    this._host = document.body.lastElementChild;
    this._view = new ResonantView({
      markup: CodeBlockBar.MARKUP,
      state: { barShown: false, barPosition: '', insertShown: false, copyLabel: CodeBlockBar.COPY_LABEL },
      handlers: {
        copy: () => this._copy(),
        insert: () => this._insert(),
        leave: (item, e) => { if (!this._inside(e.relatedTarget)) this.hide(); },
      },
    }).mount(this._host).flush();
    const scroll = this._ctx.els.scroll;
    scroll.addEventListener('mouseover', (e) => this._onOver(e));
    scroll.addEventListener('mouseout', (e) => { if (this._pre && !this._inside(e.relatedTarget)) this.hide(); });
    scroll.addEventListener('scroll', () => this.hide());
  }

  hide() {
    if (!this._view) return;
    this._view.set({ barShown: false });
    this._pre = null;
  }

  _inside(node) {
    return !!node && ((this._pre && this._pre.contains(node)) || this._host.contains(node));
  }

  _onOver(e) {
    const pre = e.target.closest ? e.target.closest('.cm-asst-body pre') : null;
    if (!pre || pre === this._pre) return;
    this._pre = pre;
    const r = pre.getBoundingClientRect();
    const top = Math.max(r.top, this._ctx.els.scroll.getBoundingClientRect().top) + 6;
    const right = window.innerWidth - r.right + 6;
    this._view.set({ barShown: true, barPosition: 'top: ' + top + 'px; right: ' + right + 'px', insertShown: this._ctx.codeEditorDocked() }).flush();
  }

  _insert() {
    if (!this._pre) return;
    const ce = this._ctx.codeEditor();
    if (ce && ce.insertAtCaret) ce.insertAtCaret(this._pre.textContent || '');
  }

  async _copy() {
    if (!this._pre) return;
    const ok = await Clipboard.copyText(this._pre.textContent || '');
    this._view.set({ copyLabel: ok ? 'Copied' : 'Copy failed' });
    clearTimeout(this._flashTimer);
    this._flashTimer = setTimeout(() => this._view.set({ copyLabel: CodeBlockBar.COPY_LABEL }), CodeBlockBar.FLASH_MS);
  }
}
