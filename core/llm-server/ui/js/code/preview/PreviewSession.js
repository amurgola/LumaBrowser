import ConsoleLog from '../panel/ConsoleLog.js';
import PreviewPane from './PreviewPane.js';
import RuntimeMarks from './RuntimeMarks.js';

export default class PreviewSession {
  static WEB_ADDRESS = /^https?:\/\//i;
  static HTML_FILE = /\.html?$/i;
  static RELOAD_DELAY_MS = 150;

  constructor(host, { workspace, preview, alsoObserve, setOpen, onConsole }) {
    this._ws = workspace;
    this._preview = preview;
    this._setOpen = setOpen;
    this._onConsole = onConsole;
    this._reloadTimer = null;
    this.isOpen = false;
    this.log = new ConsoleLog();
    this._pane = new PreviewPane(host, { preview, alsoObserve, handlers: this._paneHandlers() });
    preview.onEvent((event) => this._onEvent(event || {}));
  }

  open() {
    const active = this._ws.files.activePath;
    return this._go({ path: active && PreviewSession.HTML_FILE.test(active) ? active : '' });
  }

  close() {
    if (!this.isOpen) return;
    this._closed();
    this._preview.close();
  }

  fileChanged() {
    if (!this.isOpen) return;
    clearTimeout(this._reloadTimer);
    this._reloadTimer = setTimeout(() => this._preview.reload(), PreviewSession.RELOAD_DELAY_MS);
  }

  setCovered(reason, on) {
    this._pane.setCovered(reason, on);
  }

  clearConsole() {
    this.log.clear();
    this._consoleChanged();
  }

  remark() {
    if (this._ws.monaco) RuntimeMarks.apply(this._ws.monaco, this._ws.files, this.log.errorsInFiles());
  }

  _paneHandlers() {
    return {
      go: (address) => this._go(PreviewSession.WEB_ADDRESS.test(address) ? { url: address } : { path: address }),
      reload: () => this._preview.reload(),
      devtools: () => this._preview.toggleDevTools(),
      popOut: () => this._preview.focus(),
      close: () => this.close(),
    };
  }

  async _go(target) {
    this._show();
    const reply = await this._preview.open({ conversationId: this._ws.client.conversationId, ...target });
    if (!reply || !reply.success) {
      this._pane.setNote((reply && reply.error) || 'The preview could not start.');
      return false;
    }
    this._pane.setNote('');
    this._pane.setAddress(reply.url);
    return true;
  }

  _show() {
    if (this.isOpen) return;
    this.isOpen = true;
    this._setOpen(true);
    this._pane.show();
    if (this._ws.editor) this._ws.editor.layout();
  }

  _closed() {
    this.isOpen = false;
    clearTimeout(this._reloadTimer);
    this._pane.hide();
    this._setOpen(false);
    this.log.clear();
    this._consoleChanged();
    if (this._ws.editor) this._ws.editor.layout();
  }

  _onEvent(event) {
    if (event.type === 'console') { this.log.add(event); this._consoleChanged(); }
    else if (event.type === 'navigating') this.clearConsole();
    else if (event.type === 'page') this._pane.setAddress(event.url || '');
    else if (event.type === 'loading') this._pane.setLoading(event.loading);
    else if (event.type === 'closed' && this.isOpen) this._closed();
  }

  _consoleChanged() {
    this.remark();
    this._onConsole();
  }
}
