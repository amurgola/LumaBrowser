export default class PermissionPrompts {
  static DECISIONS = { 'perm-once': 'once', 'perm-always': 'always', 'perm-block': 'block' };

  constructor({ store, addressBar }) {
    this._store = store;
    this._addressBar = addressBar;
    this._prompts = new Map();
  }

  get size() {
    return this._prompts.size;
  }

  install() {
    const api = window.permissionPromptAPI;
    if (!api) return;
    api.onPrompt((p) => this._add(p));
    api.onClose((p) => this._remove(p));
  }

  current() {
    for (const p of this._prompts.values()) {
      if (p.tabId == null || p.tabId === this._store.activeTabId) return p;
    }
    return null;
  }

  render() {
    if (!window.chromeOverlayAPI) return;
    const p = this.current();
    if (!p) { window.chromeOverlayAPI.hide('perm'); return; }
    window.chromeOverlayAPI.show({ id: 'perm', surface: PermissionPrompts.surface(p), ...this._placement() });
  }

  static surface(p) {
    const button = (action, label, primary = false) => ({ key: action, action, id: p.requestId, label, primary });
    const notifications = Array.isArray(p.kinds) && p.kinds.includes('notifications');
    return {
      kind: 'permission',
      key: `perm-${p.requestId}`,
      title: `${p.host || p.origin} wants to`,
      what: p.what || 'use your camera and microphone',
      buttons: notifications
        ? [button('perm-always', 'Allow', true), button('perm-block', 'Block')]
        : [button('perm-once', 'Allow once', true), button('perm-always', 'Always allow'), button('perm-block', 'Block')],
    };
  }

  handleAction(payload) {
    const p = payload && payload.id != null ? this._prompts.get(String(payload.id)) : null;
    if (!p) { this.render(); return; }
    const decision = PermissionPrompts.DECISIONS[payload.action] || 'dismiss';
    this._prompts.delete(p.requestId);
    if (window.permissionPromptAPI) window.permissionPromptAPI.respond(p.requestId, decision);
    this.render();
  }

  _add(p) {
    if (!p || p.requestId == null) return;
    this._prompts.set(String(p.requestId), { ...p, requestId: String(p.requestId) });
    this.render();
  }

  _remove(p) {
    if (!p || p.requestId == null) return;
    if (this._prompts.delete(String(p.requestId))) this.render();
  }

  _placement() {
    const r = this._addressBar.anchorRect() || { left: 12, bottom: 48 };
    const width = Math.min(380, Math.max(260, window.innerWidth - 24));
    const x = Math.max(0, Math.min(r.left, window.innerWidth - width));
    return { x, y: r.bottom + 6, width, maxHeight: 160, estHeight: 104 };
  }
}
