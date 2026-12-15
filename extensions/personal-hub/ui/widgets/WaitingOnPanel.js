import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import AssistantTier from '../AssistantTier.js';
import AssistantOffNote from './AssistantOffNote.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';
import WaitingOnView from './WaitingOnView.js';

export default class WaitingOnPanel {
  static LABEL = 'Waiting on';
  static OFF_TEXT = 'The assistant is off. Tasks you hand off wait here once it is on.';
  static ON_MARKUP = '<div class="hub-waiting-panel"></div>';
  static ACTION = '<button type="button" class="hub-row-action hub-waiting-open" res-display="assistantOn" '
    + 'title="The tasks you handed to someone, and when each comes back" '
    + `res-attr="{ 'aria-expanded': waitingOpen ? 'true' : 'false' }" res-onclick="res.toggleWaiting">${WaitingOnPanel.LABEL}</button>`;
  static OFF_MARKUP = '<div class="hub-waiting-panel hub-widget">'
    + HubWidgetTemplates.head(WaitingOnPanel.LABEL, `<span class="hub-spacer"></span>${HubWidgetTemplates.closeButton('close')}`)
    + '<div res="offNotes" res-use="offNote"></div></div>';

  constructor(root, host, { onToggle = () => {} } = {}) {
    this._root = root;
    this._host = host;
    this._onToggle = onToggle;
    this._el = null;
    this._dispose = null;
    this._opener = null;
    this._onKey = (event) => { if (event.key === 'Escape') this.close(); };
  }

  isOpen() {
    return !!this._el;
  }

  toggle(opener) {
    this._opener = opener || null;
    return this.isOpen() ? this.close() : this.open();
  }

  async open() {
    this.close();
    const overlay = this._overlay();
    this._el = overlay;
    this._root.appendChild(overlay);
    this._root.ownerDocument.addEventListener('keydown', this._onKey);
    this._onToggle(true);
    const off = await AssistantTier.isOn(this._host) === false;
    if (this._el !== overlay) return undefined;
    const view = this._mountPanel(overlay, off);
    if (!off) {
      const dispose = await WaitingOnView.mount(overlay.querySelector('.hub-waiting-panel'), this._host, { onClose: () => this.close() });
      if (this._el !== overlay) return dispose();
      this._dispose = dispose;
    }
    await view.settled();
    return this._focusClose(overlay);
  }

  close() {
    if (!this._el) return;
    if (this._dispose) this._dispose();
    this._dispose = null;
    this._root.ownerDocument.removeEventListener('keydown', this._onKey);
    if (this._el.parentNode) this._el.parentNode.removeChild(this._el);
    this._el = null;
    this._onToggle(false);
    if (this._opener && this._opener.isConnected) this._opener.focus();
  }


  _overlay() {
    const overlay = this._root.ownerDocument.createElement('div');
    overlay.className = 'hub-detail';
    overlay.setAttribute('role', 'region');
    overlay.setAttribute('aria-label', WaitingOnPanel.LABEL);
    return overlay;
  }

  _mountPanel(overlay, off) {
    return new ResonantView({
      markup: off ? WaitingOnPanel.OFF_MARKUP : WaitingOnPanel.ON_MARKUP,
      templates: { offNote: AssistantOffNote.TEMPLATE },
      state: { offNotes: off ? [{ key: 'off', offText: WaitingOnPanel.OFF_TEXT }] : [] },
      handlers: {
        close: () => this.close(),
        openAssistantSettings: AssistantOffNote.opener(this._host, this._root.ownerDocument),
      },
    }).mount(overlay);
  }

  _focusClose(overlay) {
    const close = overlay.querySelector('.hub-close');
    if (close && overlay.isConnected) close.focus();
  }
}
