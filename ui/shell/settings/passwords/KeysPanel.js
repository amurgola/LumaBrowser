import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import Clipboard from '../../../../core/llm-server/ui/js/dom/Clipboard.js';
import SettingsListTemplates from '../SettingsListTemplates.js';
import PasswordsTemplates from './PasswordsTemplates.js';
import DeleteArming from './DeleteArming.js';

export default class KeysPanel {
  static MASK = PasswordsTemplates.MASK;

  static EMPTY_EDITOR = { open: false, id: null, name: '', value: '', notes: '', aiAccess: false, error: '' };

  constructor({ feedback, security = null }) {
    this._feedback = feedback;
    this._security = security;
    this._keys = [];
    this._revealed = new Map();
    this._deleting = new DeleteArming({ onChange: () => this.render() });
    this._view = new ResonantView({
      templates: PasswordsTemplates.TEMPLATES,
      state: { keys: [], editor: { ...KeysPanel.EMPTY_EDITOR } },
      handlers: {
        add: () => this.openEditor(null),
        cancel: () => this.closeEditor(),
        save: (_, event) => { event.preventDefault(); this._save(); },
        action: (entry) => this._act(entry),
      },
    });
  }

  install() {
    this._api = window.vaultAPI;
    const host = document.getElementById('gsKeySection');
    if (!this._api || !host) return false;
    this._view.mount(host);
    document.addEventListener('settings:open', () => this.refresh());
    document.addEventListener('settings:close', () => { this._revealed.clear(); this.closeEditor(); });
    const tab = document.querySelector('.settings-tab[data-tab="passwords"]');
    if (tab) tab.addEventListener('click', () => this.refresh());
    return true;
  }

  async refresh() {
    let items = [];
    try { items = await this._api.list(); } catch (_) { items = []; }
    this._keys = (Array.isArray(items) ? items : []).filter((i) => i.type === 'key');
    this._revealed.clear();
    this.render();
  }

  render() {
    if (!this._view.isMounted) return;
    this._view.set({ keys: this._keys.map((key) => this._row(key)) });
  }

  _row(key) {
    const revealed = this._revealed.get(key.id);
    return PasswordsTemplates.row({
      id: key.id,
      site: key.title,
      tags: key.aiAccess ? [PasswordsTemplates.tag('Assistant', 'The assistant may use this key by its placeholder')] : [],
      userCode: key.placeholder || '',
      secret: PasswordsTemplates.secretText(revealed),
      actions: [
        PasswordsTemplates.revealAction(key.id, revealed),
        SettingsListTemplates.action('copy', 'Copy', key.id),
        SettingsListTemplates.action('edit', 'Edit', key.id),
        PasswordsTemplates.deleteAction(key.id, this._deleting.isArmed(key.id)),
      ],
    });
  }

  async _unlocked() {
    return this._security ? this._security.request() : true;
  }

  async _act(entry) {
    const id = entry.target;
    if (entry.id === 'edit') { this.openEditor(id); return; }
    if (entry.id === 'delete') { await this._delete(id); return; }
    if (entry.id === 'reveal' && this._revealed.has(id)) { this._revealed.delete(id); this.render(); return; }
    if (!(await this._unlocked())) return;
    const res = await this._api.reveal(id);
    if (!res || !res.success) return;
    if (entry.id === 'copy') { await Clipboard.copyText(res.password); this._feedback.toast('Key copied', 'ok'); return; }
    this._revealed.set(id, res.password);
    this.render();
  }

  async _delete(id) {
    if (!this._deleting.confirm(id)) return;
    await this._api.remove(id);
    await this.refresh();
  }

  openEditor(id) {
    const key = id ? this._keys.find((candidate) => candidate.id === id) : null;
    this._view.set({
      editor: {
        ...KeysPanel.EMPTY_EDITOR,
        open: true,
        id: key ? key.id : null,
        name: key ? key.title : '',
        notes: key ? key.notes || '' : '',
        aiAccess: !!(key && key.aiAccess),
      },
    });
    this._view.flush();
    document.getElementById('gsKeyName').focus();
  }

  closeEditor() {
    if (!this._view.isMounted) return;
    this._view.set({ editor: { ...KeysPanel.EMPTY_EDITOR } });
  }

  async _save() {
    if (!(await this._unlocked())) return;
    const { editor } = this._view.state;
    const res = await this._api.save({
      type: 'key', id: editor.id || undefined, title: editor.name, value: editor.value, notes: editor.notes, aiAccess: editor.aiAccess,
    });
    if (!res || !res.success) { editor.error = (res && res.error) || 'Could not save'; return; }
    this.closeEditor();
    await this.refresh();
  }
}
