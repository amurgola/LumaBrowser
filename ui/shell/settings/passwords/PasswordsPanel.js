import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import Clipboard from '../../../../core/llm-server/ui/js/dom/Clipboard.js';
import SettingsListTemplates from '../SettingsListTemplates.js';
import PasswordsTemplates from './PasswordsTemplates.js';
import DeleteArming from './DeleteArming.js';

export default class PasswordsPanel {
  static MASK = PasswordsTemplates.MASK;

  static INTRO = 'Saved sign-ins for the sites you use. LumaBrowser fills them for you and only on the site they belong to.';

  static EMPTY_EDITOR = {
    open: false, id: null, origin: '', username: '', password: '', showPassword: false, notes: '', totp: '', aiAccess: false, error: '',
  };

  constructor({ feedback, security = null }) {
    this._feedback = feedback;
    this._security = security;
    this._items = [];
    this._never = [];
    this._status = {};
    this._revealed = new Map();
    this._deleting = new DeleteArming({ onChange: () => this.render() });
    this._headView = new ResonantView({ state: { statusText: PasswordsPanel.INTRO, warning: '' } });
    this._view = new ResonantView({
      templates: PasswordsTemplates.TEMPLATES,
      state: {
        offerToSave: true,
        search: '',
        loginCount: 0,
        logins: [],
        editor: { ...PasswordsPanel.EMPTY_EDITOR },
      },
      handlers: {
        setOffer: () => this._api.setOfferToSave(this._view.state.offerToSave),
        search: () => this.render(),
        add: () => this.openEditor(null),
        importFile: () => this._import(),
        exportFile: () => this._export(),
        cancel: () => this.closeEditor(),
        togglePassword: () => { const { editor } = this._view.state; editor.showPassword = !editor.showPassword; },
        generate: () => this._generate(),
        save: (_, event) => { event.preventDefault(); this._saveEditor(); },
        action: (entry) => this._act(entry),
      },
    });
    this._neverView = new ResonantView({
      templates: PasswordsTemplates.TEMPLATES,
      state: { never: [] },
      handlers: { removeNever: (row) => this._removeNever(row.origin) },
    });
  }

  install() {
    this._api = window.vaultAPI;
    const hosts = ['gsVaultHead', 'gsVaultBody', 'gsVaultNeverSection'].map((id) => document.getElementById(id));
    if (!this._api || hosts.some((host) => !host)) return false;
    this._headView.mount(hosts[0]);
    this._view.mount(hosts[1]);
    this._neverView.mount(hosts[2]);
    document.addEventListener('settings:open', () => this.refresh());
    const tab = document.querySelector('.settings-tab[data-tab="passwords"]');
    if (tab) tab.addEventListener('click', () => this.refresh());
    document.addEventListener('settings:close', () => this._forgetSecrets());
    return true;
  }

  async refresh() {
    try {
      const [status, items, never] = await Promise.all([this._api.status(), this._api.list(), this._api.neverList()]);
      this._status = status || {};
      this._items = (Array.isArray(items) ? items : []).filter((i) => (i.type || 'login') === 'login');
      this._never = Array.isArray(never) ? never : [];
    } catch (_) {
      this._status = {};
      this._items = [];
      this._never = [];
    }
    this._forgetSecrets();
    this.render();
  }

  render() {
    if (!this._view.isMounted) return;
    this._renderStatus();
    const shown = PasswordsPanel.filter(this._items, this._view.state.search);
    this._view.state.loginCount = this._items.length;
    this._view.set({ logins: shown.map((item) => this._row(item)) });
    this._neverView.set({ never: this._never.map((origin) => ({ key: origin, origin })) });
  }

  _renderStatus() {
    const s = this._status || {};
    this._view.state.offerToSave = s.offerToSave !== false;
    const count = this._items.length;
    const where = s.encrypted ? 'encrypted with your Windows account' : 'stored on this computer';
    this._headView.set({
      statusText: count
        ? `${count} saved password${count === 1 ? '' : 's'}, ${where}. LumaBrowser fills them only on the site they belong to.`
        : PasswordsPanel.INTRO,
      warning: PasswordsPanel.warningFor(s),
    });
  }

  static warningFor(status) {
    if (status.unreadable) return 'The saved passwords were encrypted by another Windows account or computer and cannot be opened here. Nothing will be changed or overwritten.';
    if (status.encrypted === false) return 'This system offers no keychain, so saved passwords are kept unencrypted on this computer.';
    return '';
  }

  static filter(items, query) {
    const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return items;
    return items.filter((i) => {
      const hay = `${i.host} ${i.origin} ${i.username} ${i.title}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }

  _row(item) {
    const revealed = this._revealed.get(item.id);
    const tags = [];
    if (item.aiAccess) tags.push(PasswordsTemplates.tag('Assistant', 'The assistant may sign in with this login'));
    if (item.hasTotp) tags.push(PasswordsTemplates.tag('2FA', 'Holds a two-factor secret'));
    const actions = [PasswordsTemplates.revealAction(item.id, revealed), SettingsListTemplates.action('copy', 'Copy', item.id)];
    if (item.hasTotp) actions.push(SettingsListTemplates.action('code', 'Code', item.id, { title: 'Copy the current two-factor code' }));
    actions.push(SettingsListTemplates.action('edit', 'Edit', item.id));
    actions.push(PasswordsTemplates.deleteAction(item.id, this._deleting.isArmed(item.id)));
    return PasswordsTemplates.row({
      id: item.id,
      site: item.host || item.origin,
      siteTitle: item.origin || '',
      tags,
      user: item.username || '(no username)',
      secret: PasswordsTemplates.secretText(revealed),
      actions,
    });
  }

  async _act(entry) {
    const id = entry.target;
    if (entry.id === 'reveal') await this._toggleReveal(id);
    else if (entry.id === 'copy') await this._copy(id);
    else if (entry.id === 'code') await this._copyCode(id);
    else if (entry.id === 'edit') await this.openEditor(id);
    else if (entry.id === 'delete') await this._delete(id);
  }

  async _unlocked() {
    return this._security ? this._security.request() : true;
  }

  async _toggleReveal(id) {
    if (this._revealed.has(id)) this._revealed.delete(id);
    else {
      if (!(await this._unlocked())) return;
      const res = await this._api.reveal(id);
      if (res && res.success) this._revealed.set(id, res.password);
    }
    this.render();
  }

  async _copy(id) {
    if (!(await this._unlocked())) return;
    const res = await this._api.reveal(id);
    if (!res || !res.success) return;
    await Clipboard.copyText(res.password);
    this._feedback.toast('Password copied', 'ok');
  }

  async _copyCode(id) {
    if (!(await this._unlocked())) return;
    const res = await this._api.totpCode(id);
    if (!res || !res.success) { this._feedback.toast((res && res.error) || 'No code', 'bad'); return; }
    await Clipboard.copyText(res.code);
    this._feedback.toast(`Code ${res.code} copied (${res.secondsLeft} s left)`, 'ok');
  }

  async _delete(id) {
    if (!this._deleting.confirm(id)) return;
    await this._api.remove(id);
    await this.refresh();
  }

  async _removeNever(origin) {
    await this._api.neverRemove(origin);
    await this.refresh();
  }

  async openEditor(id) {
    const item = id ? this._items.find((i) => i.id === id) : null;
    if (item && !(await this._unlocked())) return;
    let secret = { password: '', totp: '' };
    if (item) {
      const res = await this._api.reveal(item.id);
      if (res && res.success) secret = { password: res.password || '', totp: res.totp || '' };
    }
    this._view.set({
      editor: {
        ...PasswordsPanel.EMPTY_EDITOR,
        open: true,
        id: item ? item.id : null,
        aiAccess: !!(item && item.aiAccess),
        origin: item ? item.origin : '',
        username: item ? item.username : '',
        notes: item ? item.notes || '' : '',
        password: secret.password,
        totp: secret.totp,
      },
    });
    this._view.flush();
    document.getElementById(item ? 'gsVaultUser' : 'gsVaultOrigin').focus();
  }

  closeEditor() {
    this._view.set({ editor: { ...PasswordsPanel.EMPTY_EDITOR } });
  }

  async _generate() {
    const password = await this._api.generate();
    Object.assign(this._view.state.editor, { password, showPassword: true });
  }

  async _saveEditor() {
    const { editor } = this._view.state;
    const aiAccess = editor.aiAccess === true;
    if (aiAccess && !(await this._unlocked())) return;
    const res = await this._api.save({
      id: editor.id || undefined, origin: editor.origin, username: editor.username, password: editor.password, notes: editor.notes, aiAccess,
      totp: editor.totp,
    });
    if (!res || !res.success) { editor.error = (res && res.error) || 'Could not save'; return; }
    this.closeEditor();
    await this.refresh();
  }

  async _import() {
    const res = await this._api.importFile();
    if (!res || res.canceled) return;
    if (!res.success) { this._feedback.toast(res.error || 'Import failed', 'bad'); return; }
    this._feedback.toast(PasswordsPanel.importSummary(res), 'ok');
    await this.refresh();
  }

  static importSummary({ added = 0, updated = 0, skipped = 0 }) {
    const parts = [`${added} added`];
    if (updated) parts.push(`${updated} updated`);
    if (skipped) parts.push(`${skipped} skipped`);
    return `Imported passwords: ${parts.join(', ')}`;
  }

  async _export() {
    if (!(await this._unlocked())) return;
    const res = await this._api.exportFile();
    if (!res || res.canceled) return;
    if (res.success) this._feedback.toast('Passwords exported. The file is not encrypted: delete it when you are done.', 'ok');
    else this._feedback.toast(res.error || 'Export failed', 'bad');
  }

  _forgetSecrets() {
    this._revealed.clear();
    if (this._view.isMounted && this._view.state.editor.open) this.closeEditor();
  }
}
