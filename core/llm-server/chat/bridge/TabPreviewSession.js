const BridgeGlobals = require('./BridgeGlobals');

class TabPreviewSession {
  static forRouter(router, hooks = {}) {
    const hostTabId = (router && router.llmServerService) ? router.llmServerService.pinnedTabId : null;
    return new TabPreviewSession({ preview: BridgeGlobals.tabPreview(), hostTabId, hooks });
  }

  constructor({ preview = null, hostTabId = null, hooks = {} } = {}) {
    this._preview = preview;
    this._hostTabId = hostTabId;
    this._hooks = hooks || {};
    this._active = null;
    this._drivenTabId = null;
    this._ended = false;
  }

  tabId() {
    return this._active;
  }

  start(tabId) {
    if (tabId == null || tabId === this._drivenTabId) return;
    const lookupHasCard = this._active != null && this._active !== this._drivenTabId;
    this._drivenTabId = tabId;
    if (!lookupHasCard) this._show(tabId);
  }

  show(tabId) {
    this._show(tabId);
  }

  async release(tabId) {
    const handBack = this._drivenTabId != null && this._drivenTabId !== tabId;
    if (!(await this._freeze(tabId, { withFrame: !handBack }))) return;
    if (handBack) this._show(this._drivenTabId);
  }

  async end() {
    this._ended = true;
    await this._freeze(this._active, { withFrame: true });
  }

  _show(tabId) {
    if (!this._canAttach(tabId) || tabId === this._active) return;
    const previous = this._active;
    if (!this._attach(tabId)) return;
    this._active = tabId;
    if (previous != null) this._emit({ phase: 'tab-end', tabId: previous, frame: null });
    this._emit({ phase: 'tab', tabId });
  }

  async _freeze(tabId, { withFrame }) {
    if (tabId == null || this._active !== tabId) return false;
    const frame = withFrame ? await this._captureFrame() : null;
    if (this._active !== tabId) return false;
    this._active = null;
    try { this._preview.detach(); } catch (_) {}
    this._emit({ phase: 'tab-end', tabId, frame });
    return true;
  }

  _canAttach(tabId) {
    if (!this._preview || this._hostTabId == null || tabId == null || this._ended) return false;
    if (typeof this._preview.isEnabled === 'function' && !this._preview.isEnabled()) return false;
    return !this._heldByAnotherTurn();
  }

  _heldByAnotherTurn() {
    if (typeof this._preview.previewedTabId !== 'function') return false;
    const shownTabId = this._preview.previewedTabId();
    return shownTabId != null && shownTabId !== this._active;
  }

  _attach(tabId) {
    try {
      return !!(this._preview.attach({ tabId, hostTabId: this._hostTabId }) || {}).success;
    } catch (_) {
      return false;
    }
  }

  async _captureFrame() {
    try { return await this._preview.captureFrame(); } catch (_) { return null; }
  }

  _emit(payload) {
    if (!this._hooks.onToolEvent) return;
    try { this._hooks.onToolEvent(payload); } catch (_) {}
  }
}

module.exports = TabPreviewSession;
