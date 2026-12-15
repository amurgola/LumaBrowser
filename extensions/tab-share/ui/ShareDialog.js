import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import ShareText from './ShareText.js';

export default class ShareDialog {
  static DONE_GUARD_MS = 400;

  static CLOSE_MS = 120;

  static COPIED_MS = 1500;

  static UNAVAILABLE = 'Sharing is currently unavailable.';

  static MODE_HELP = {
    view: 'They watch the tab live. Nothing they do reaches the page.',
    interact: 'They can click, scroll and type in the tab, including on sites where you are signed in.',
  };

  static MARKUP = '<div class="lm-overlay" res-style="open ? \'is-open\' : \'\'" res-onclick="res.backdrop">'
    + '<div class="lm-modal ext-ts-modal" role="dialog" aria-modal="true" aria-labelledby="ext-ts-dlg-title">'
    + '<div class="ext-ts-head">'
    + '<div class="lm-title" id="ext-ts-dlg-title">Share tab</div>'
    + '<div class="ext-ts-tab-title" id="ext-ts-dlg-tab-title" res="tabTitle" res-attr="{ title: tabTitle, hidden: !tabTitle }"></div>'
    + '<div class="ext-ts-tab-url" id="ext-ts-dlg-tab-url" res="tabUrl" res-attr="{ title: tabUrl, hidden: !tabUrl }"></div>'
    + '</div>'
    + '<div class="ext-ts-modes" id="ext-ts-dlg-modes">'
    + ShareDialog._modeMarkup('view')
    + ShareDialog._modeMarkup('interact')
    + '</div>'
    + '<div class="ext-ts-link" id="ext-ts-dlg-link" res-attr="{ hidden: !shared }">'
    + '<div class="ext-ts-linkrow">'
    + '<input class="lm-input" id="ext-ts-dlg-url" readonly spellcheck="false" aria-label="Share link" res-attr="{ value: url }">'
    + '<button type="button" class="luma-btn" id="ext-ts-dlg-copy" res="copyLabel" res-onclick="res.copyLink"></button>'
    + '</div>'
    + '<div class="ext-ts-meta"><span class="luma-dot" id="ext-ts-dlg-dot" res-style="dot"></span><span id="ext-ts-dlg-viewers" res="viewersText"></span></div>'
    + '</div>'
    + '<div class="luma-callout warn" id="ext-ts-dlg-warn" res="warning" res-attr="{ hidden: !warning }"></div>'
    + '<div class="lm-actions" id="ext-ts-dlg-actions" res="actions" res-use="tsDialogAction" res-container></div>'
    + '</div>'
    + '</div>';

  static ACTION = '<button type="button" class="luma-btn" res-style="tone" res-prop="label" res-attr="{ disabled: disabled }" res-onclick="res.dialogAction"></button>';

  constructor(owner, tabId, tab) {
    this._owner = owner;
    this.tabId = tabId;
    this._tab = tab || {};
    const existing = owner.shareForTab(tabId);
    this._mode = existing ? existing.mode : 'view';
    this._warning = '';
    this._copied = false;
    this._creating = false;
    this._offeredCreate = false;
    this._doneArmedAt = 0;
    this._root = null;
    this._view = null;
    this._onKey = (event) => this._closeOnEscape(event);
  }

  open() {
    this._armDone(this._owner.shareForTab(this.tabId));
    this._warnIfUnavailable();
    document.body.insertAdjacentHTML('beforeend', ShareDialog.MARKUP);
    this._root = document.body.lastElementChild;
    this._view = new ResonantView({
      templates: { tsDialogAction: ShareDialog.ACTION },
      state: this._state(),
      handlers: this._handlers(),
    }).mount(this._root).flush();
    document.addEventListener('keydown', this._onKey);
    requestAnimationFrame(() => requestAnimationFrame(() => this._show({ open: true })));
  }

  update() {
    const share = this._owner.shareForTab(this.tabId);
    if (share) this._mode = share.mode;
    this._armDone(share);
    this._warnIfUnavailable();
    this._show(this._state());
  }

  close() {
    document.removeEventListener('keydown', this._onKey);
    this._owner.dialogClosed(this);
    this._show({ open: false });
    const root = this._root;
    setTimeout(() => { if (root && root.parentNode) root.parentNode.removeChild(root); }, ShareDialog.CLOSE_MS);
  }

  static _modeMarkup(mode) {
    return `<label class="ext-ts-mode" data-mode="${mode}" res-style="mode === '${mode}' ? 'is-on' : ''">`
      + `<input type="radio" name="ext-ts-mode" value="${mode}" res-attr="{ checked: mode === '${mode}' }" res-onchange="res.pickMode">`
      + `<span class="ext-ts-mode-name">${ShareText.mode(mode)}</span>`
      + `<span class="ext-ts-mode-help">${ShareDialog.MODE_HELP[mode]}</span>`
      + '</label>';
  }

  _handlers() {
    return {
      backdrop: (_, event) => { if (event.target === this._root) this.close(); },
      pickMode: (_, event) => this._pickMode(event.target.value),
      copyLink: () => this._copyLink(),
      dialogAction: (action) => this._runAction(action.key),
    };
  }

  _warnIfUnavailable() {
    const status = this._owner.status;
    if (!status.available) this._warning = status.reason || ShareDialog.UNAVAILABLE;
  }

  _showError(text) {
    this._warning = text || '';
    this._show(this._state());
  }

  _state() {
    const share = this._owner.shareForTab(this.tabId);
    const status = this._owner.status;
    return {
      open: !!(this._view && this._view.state.open),
      tabTitle: this._tab.title || '',
      tabUrl: this._tab.url || '',
      mode: this._mode,
      shared: !!share,
      url: share ? (share.url || '') : '',
      copyLabel: this._copied ? 'Copied' : 'Copy',
      dot: share ? ShareText.dot(share) : '',
      viewersText: share ? ShareDialog._viewersText(share) : '',
      warning: this._warning,
      actions: share ? ShareDialog._sharedActions() : this._createActions(status.available),
    };
  }

  static _viewersText(share) {
    return share.live
      ? `${ShareText.watching(share)}. The tab stays shared until you stop it, even if you close it.`
      : 'The tab is not running right now. The link resumes when it is restored.';
  }

  static _sharedActions() {
    return [
      { key: 'stop', label: 'Stop sharing', tone: 'danger', disabled: false },
      { key: 'done', label: 'Done', tone: 'primary', disabled: false },
    ];
  }

  _createActions(available) {
    return [
      { key: 'cancel', label: 'Cancel', tone: '', disabled: false },
      { key: 'create', label: 'Create link', tone: 'primary', disabled: !available || this._creating },
    ];
  }

  _armDone(share) {
    if (!share) {
      this._offeredCreate = true;
      return;
    }
    if (!this._offeredCreate) return;
    this._offeredCreate = false;
    this._doneArmedAt = Date.now() + ShareDialog.DONE_GUARD_MS;
  }

  _runAction(key) {
    if (key === 'cancel') this.close();
    else if (key === 'create') this._create();
    else if (key === 'stop') this._stop();
    else if (key === 'done' && Date.now() >= this._doneArmedAt) this.close();
  }

  async _pickMode(mode) {
    this._mode = mode;
    const share = this._owner.shareForTab(this.tabId);
    if (share && share.mode !== mode) {
      const result = await this._owner.invoke('setMode', share.id, mode).catch(() => null);
      if (result && !result.success) this._warning = result.error || '';
    }
    this._show(this._state());
  }

  async _create() {
    this._creating = true;
    this.update();
    const result = await this._owner.invoke('share', this.tabId, this._mode).catch((err) => ({ success: false, error: err && err.message }));
    this._creating = false;
    if (!result || !result.success) {
      this._showError((result && result.error) || 'Could not share this tab.');
      return;
    }
    await this._owner.refresh();
    this._selectLink();
  }

  async _stop() {
    const share = this._owner.shareForTab(this.tabId);
    if (share) await this._owner.stop(share.id);
    this.close();
  }

  async _copyLink() {
    const input = this._root.querySelector('#ext-ts-dlg-url');
    if (!input.value) return;
    try {
      await navigator.clipboard.writeText(input.value);
    } catch (_) {
      input.select();
      if (document.execCommand) document.execCommand('copy');
    }
    this._copied = true;
    this.update();
    setTimeout(() => { this._copied = false; if (this._root.isConnected) this.update(); }, ShareDialog.COPIED_MS);
  }

  _selectLink() {
    const input = this._root.querySelector('#ext-ts-dlg-url');
    if (!input || !input.value) return;
    try { input.focus(); input.select(); } catch (_) {}
  }

  _closeOnEscape(event) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    this.close();
  }

  _show(values) {
    if (this._view) this._view.set(values).flush();
  }
}
