export default class VaultSavePrompt {
  static LAYER = 'vault';

  static DECISIONS = { 'vault-save': 'save', 'vault-never': 'never', 'vault-dismiss': 'dismiss' };

  constructor({ store, addressBar, onAnswered = () => {} }) {
    this._store = store;
    this._addressBar = addressBar;
    this._onAnswered = onAnswered;
    this._prompts = new Map();
  }

  get size() {
    return this._prompts.size;
  }

  install() {
    const api = window.vaultAPI;
    if (!api) return;
    api.onSavePrompt((p) => this._add(p));
    api.onSavePromptClose((p) => this._remove(p));
  }

  current() {
    for (const p of this._prompts.values()) if (p.tabId === this._store.activeTabId) return p;
    return null;
  }

  render() {
    if (!window.chromeOverlayAPI) return;
    const p = this.current();
    if (!p) { window.chromeOverlayAPI.hide(VaultSavePrompt.LAYER); return; }
    window.chromeOverlayAPI.show({ id: VaultSavePrompt.LAYER, surface: VaultSavePrompt.surface(p), ...this._placement() });
  }

  static surface(p) {
    const button = (action, label, primary = false) => ({ key: action, action, id: p.promptId, label, primary });
    const save = button('vault-save', p.update ? 'Update' : 'Save', true);
    const notNow = button('vault-dismiss', 'Not now');
    if (p.kind === 'profile') {
      return {
        kind: 'vault', key: `vault-${p.promptId}`, dots: false, user: p.summary || '',
        title: p.update ? 'Update your saved address?' : 'Save this address for autofill?',
        buttons: [save, notNow],
      };
    }
    return {
      kind: 'vault', key: `vault-${p.promptId}`, dots: true, user: p.username || 'No username',
      title: p.update ? `Update your password for ${p.host}?` : `Save your password for ${p.host}?`,
      buttons: p.update ? [save, notNow] : [save, button('vault-never', 'Never for this site'), notNow],
    };
  }

  handleAction(payload) {
    const p = payload && payload.id != null ? this._prompts.get(String(payload.id)) : null;
    if (!p) { this.render(); return; }
    const decision = VaultSavePrompt.DECISIONS[payload.action] || 'dismiss';
    this._prompts.delete(p.promptId);
    if (window.vaultAPI) Promise.resolve(window.vaultAPI.answerPrompt(p.promptId, decision)).then(() => this._onAnswered(), () => {});
    this.render();
  }

  _add(p) {
    if (!p || !p.promptId) return;
    this._prompts.set(String(p.promptId), { ...p, promptId: String(p.promptId) });
    this.render();
  }

  _remove(p) {
    if (p && this._prompts.delete(String(p.promptId))) this.render();
  }

  _placement() {
    const r = this._addressBar.anchorRect() || { right: window.innerWidth - 12, bottom: 48 };
    const width = Math.min(340, Math.max(260, window.innerWidth - 24));
    const x = Math.max(0, Math.min(r.right - width, window.innerWidth - width));
    return { x, y: r.bottom + 6, width, maxHeight: 160, estHeight: 112 };
  }
}
