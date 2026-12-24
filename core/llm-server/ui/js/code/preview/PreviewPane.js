import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';
import PreviewSlot from '../../chat/turns/PreviewSlot.js';
import CodeIcons from '../CodeIcons.js';

export default class PreviewPane {
  static DIALOG = '.lm-overlay';

  static MARKUP = '<div class="ce-preview-bar"><input class="ce-preview-address" type="text" spellcheck="false" autocomplete="off" '
    + 'aria-label="Preview address" placeholder="A file of this folder, or a web address" res="address" res-onkeydown="res.key">'
    + '<div class="ce-actions">'
    + UiParts.iconButton({ iconHtml: CodeIcons.REFRESH, name: 'Reload', on: 'reload' })
    + UiParts.iconButton({ iconHtml: CodeIcons.INSPECT, name: 'Developer tools', on: 'devtools' })
    + UiParts.iconButton({ iconHtml: CodeIcons.OPEN_TAB, name: 'Open in a tab', on: 'popOut' })
    + UiParts.iconButton({ iconHtml: CodeIcons.CLOSE, name: 'Close preview', on: 'close' })
    + '</div></div>'
    + '<div class="ce-preview-stage" res-style="loading ? \'ce-preview-stage--loading\' : \'\'">'
    + '<div class="ce-preview-note" res="note" res-display="note"></div><div class="ce-preview-slot"></div></div>';

  constructor(host, { preview, alsoObserve = [], handlers }) {
    this._covers = new Set();
    this._shown = false;
    this._view = new ResonantView({
      markup: PreviewPane.MARKUP,
      state: { address: '', note: '', loading: false },
      handlers: {
        key: (item, event) => { if (event.key === 'Enter') { event.preventDefault(); handlers.go(String(this._view.state.address || '').trim()); } },
        reload: () => handlers.reload(),
        devtools: () => handlers.devtools(),
        popOut: () => handlers.popOut(),
        close: () => handlers.close(),
      },
    }).mount(host);
    this._slotElement = host.querySelector('.ce-preview-slot');
    this._slot = new PreviewSlot({ api: { tabPreview: preview }, els: { scroll: host.querySelector('.ce-preview-stage') } });
    this._follow(alsoObserve);
  }

  show() {
    this._shown = true;
    this._place();
  }

  hide() {
    this._shown = false;
    this._slot.release();
  }

  setCovered(reason, on) {
    if (on) this._covers.add(reason);
    else this._covers.delete(reason);
    this._place();
  }

  setAddress(address) {
    if (document.activeElement && document.activeElement.classList.contains('ce-preview-address')) return;
    this._view.set({ address });
  }

  setLoading(loading) {
    this._view.set({ loading: !!loading });
  }

  setNote(note) {
    this._view.set({ note: note || '' });
  }

  _place() {
    if (this._shown && this._covers.size === 0) this._slot.bind(this._slotElement);
    else this._slot.release();
  }

  _follow(alsoObserve) {
    if (window.ResizeObserver) {
      const moved = new ResizeObserver(() => this._slot.poke());
      alsoObserve.forEach((element) => moved.observe(element));
    }
    window.addEventListener('resize', () => this._slot.poke());
    new MutationObserver(() => this.setCovered('dialog', !!document.querySelector(PreviewPane.DIALOG)))
      .observe(document.body, { childList: true });
  }
}
