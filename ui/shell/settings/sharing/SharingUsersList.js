import Clipboard from '../../../../core/llm-server/ui/js/dom/Clipboard.js';
import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SettingsListTemplates from '../SettingsListTemplates.js';
import FoldGroups from '../general/FoldGroups.js';
import SharingTokensList from './SharingTokensList.js';
import SharingUserPermissions from './SharingUserPermissions.js';

export default class SharingUsersList {
  static FOLD_KEY = 'share-users';
  static FLASH_MS = 1500;
  static COPY = 'Copy';
  static COPY_LINK = 'Copy link';
  static COPIED = 'Copied!';

  static ROW = '<div class="gs-user">'
    + '<div class="gs-item-card gs-item-row">'
    + '<div class="gs-item-main">'
    + '<div class="gs-item-title"><span res-prop="name"></span> <span class="gs-item-meta" res-prop="kindText"></span></div>'
    + '<div class="gs-item-meta" res-prop="details"></div>'
    + '</div>'
    + SettingsListTemplates.button({ labelProp: 'linkLabel', on: 'copyLink', attrs: 'title: `Copy the web login link, which carries this user\'s access key`' })
    + SettingsListTemplates.button({ label: 'Permissions', on: 'togglePermissions' })
    + SettingsListTemplates.button({ label: 'New key', on: 'rotateKey', attrs: 'title: `Issue a new key; the old key and link stop working`' })
    + SettingsListTemplates.button({ label: 'Remove', on: 'removeUser' })
    + '</div>'
    + '<div class="gs-item-slot" res-prop="editors" res-use="permEditor"></div>'
    + '</div>';

  constructor({ sharingApi, reload, visibleToolGroups }) {
    this._api = sharingApi;
    this._reload = reload;
    this._visibleToolGroups = visibleToolGroups;
    this._host = document.getElementById('gsShareUsersBody');
    this._users = [];
    this._master = {};
    this._openId = null;
    this._editor = null;
    this._view = new ResonantView({
      templates: {
        ...SettingsListTemplates.TEMPLATES,
        ...SharingUserPermissions.TEMPLATES,
        userRow: SharingUsersList.ROW,
        noUsers: SettingsListTemplates.empty('No users yet.'),
      },
      state: {
        users: [],
        newUser: { name: '', kind: 'person' },
        notice: { kind: 'none', text: '', title: '', url: '', copyLabel: SharingUsersList.COPY },
      },
      handlers: this._handlers(),
    });
  }

  install() {
    if (this._host) this._view.mount(this._host);
  }

  static countText(users) {
    const count = (users || []).length;
    if (!count) return 'None yet';
    return `${count} user${count === 1 ? '' : 's'}`;
  }

  static overridesText(overrides) {
    const o = overrides || {};
    const parts = [];
    const flagCount = Object.keys(o.shareFlags || {}).length;
    if (flagCount) parts.push(`${flagCount} setting${flagCount === 1 ? '' : 's'}`);
    if (Array.isArray(o.llms)) parts.push('chat models');
    if (Array.isArray(o.imageModels)) parts.push('image models');
    if (Array.isArray(o.tools)) parts.push('tools');
    return parts.length ? `Overrides ${parts.join(', ')}` : 'Inherits everything';
  }

  static detailsText(user) {
    return [
      SharingUsersList.overridesText(user.overrides),
      SharingTokensList.usageLine(user.usage),
      user.lastUsedAt ? 'used ' + new Date(user.lastUsedAt).toLocaleDateString() : 'never used',
    ].filter(Boolean).join(' · ');
  }

  async render(cfg) {
    if (!this._view.isMounted) return;
    this._master = cfg || {};
    this._users = (cfg && cfg.users) || [];
    FoldGroups.summarize(SharingUsersList.FOLD_KEY, SharingUsersList.countText(this._users));
    if (this._openId && !this._users.some((user) => user.id === this._openId)) this._openId = null;
    this._editor = this._openId ? await this._makeEditor(this._openId) : null;
    this._view.set({ users: this._users.map((user) => this._row(user)) });
    await this._drawEditorTools();
  }

  forgetCatalog() {
    this._catalogPromise = null;
  }

  _handlers() {
    const editor = (name) => (item, event) => (this._editor ? this._editor.handlers()[name](item, event) : undefined);
    return {
      addUser: () => this._add(),
      addOnEnter: (_, event) => { if (event.key === 'Enter') this._add(); },
      copyLink: (row) => this._copyLink(row),
      togglePermissions: (row) => this._togglePermissions(row.id),
      rotateKey: (row) => this._rotate(row.id),
      removeUser: (row) => this._remove(row.id),
      copyNoticeLink: () => this._copyNoticeLink(),
      inheritList: editor('inheritList'),
      savePermissions: editor('savePermissions'),
      closePermissions: editor('closePermissions'),
      inheritTools: (editorRow) => this._drawEditorTools(editorRow),
    };
  }

  _row(user) {
    return {
      key: user.id,
      id: user.id,
      name: user.name,
      kindText: user.kind === 'group' ? 'Group' : 'Person',
      details: SharingUsersList.detailsText(user),
      linkLabel: SharingUsersList.COPY_LINK,
      editors: this._editor && user.id === this._openId ? [this._editor.row()] : [],
    };
  }

  async _makeEditor(id) {
    const user = this._users.find((entry) => entry.id === id);
    if (!user) return null;
    return new SharingUserPermissions({
      catalog: await this._catalog(),
      master: this._master,
      user,
      visibleToolGroups: this._visibleToolGroups,
      onSave: (overrides) => this._save(id, overrides),
      onClose: () => this._closeEditor(),
    });
  }

  async _drawEditorTools(editorRow) {
    if (!this._editor) return;
    await this._view.settled();
    const open = this._view.state.users.find((row) => row.id === this._openId);
    const row = editorRow || (open && open.editors[0]);
    if (row) this._editor.drawTools(this._host, row);
  }

  async _catalog() {
    if (!this._catalogPromise) this._catalogPromise = this._api.permissionCatalog().catch(() => ({}));
    return this._catalogPromise;
  }

  async _add() {
    const { newUser } = this._view.state;
    const name = (newUser.name || '').trim();
    if (!name) { document.getElementById('gsShareUserName').focus(); return undefined; }
    const r = await this._api.createUser({ name, kind: newUser.kind });
    if (!r || !r.success) return this._showNotice((r && r.error) || 'Could not add the user.');
    newUser.name = '';
    this._showLink(`Login link for ${name}`, r.loginUrl);
    return this._reload();
  }

  async _copyLink(row) {
    const r = await this._api.userLoginLink(row.id);
    if (!r || !r.success) return this._showNotice((r && r.error) || 'Could not read the login link.');
    if (!(await Clipboard.copyText(r.loginUrl))) return undefined;
    row.linkLabel = SharingUsersList.COPIED;
    setTimeout(() => { row.linkLabel = SharingUsersList.COPY_LINK; }, SharingUsersList.FLASH_MS);
    return undefined;
  }

  async _togglePermissions(id) {
    this._openId = this._openId === id ? null : id;
    await this.render(this._master);
  }

  async _save(id, overrides) {
    const r = await this._api.setUserOverrides(id, overrides);
    if (!r || !r.success) return this._showNotice((r && r.error) || 'Could not save the permissions.');
    this._showNotice('Permissions saved.');
    return this._reload();
  }

  _closeEditor() {
    this._openId = null;
    this._editor = null;
    const open = this._view.state.users.find((row) => row.editors.length);
    if (open) open.editors = [];
  }

  async _rotate(id) {
    if (!(await Dialogs.confirm('Issue a new key for this user? Their current key and login link stop working at once.', { okLabel: 'New key' }))) return;
    const r = await this._api.rotateUserKey(id);
    if (!r || !r.success) { this._showNotice((r && r.error) || 'Could not issue a new key.'); return; }
    this._showLink('New login link', r.loginUrl);
    this._reload();
  }

  async _remove(id) {
    const user = this._users.find((entry) => entry.id === id);
    if (!(await Dialogs.confirm(`Remove "${user ? user.name : 'this user'}"? Their key stops working at once.`, { okLabel: 'Remove' }))) return;
    if (this._openId === id) this._openId = null;
    await this._api.removeUser(id);
    this._reload();
  }

  _showLink(title, url) {
    Object.assign(this._view.state.notice, {
      kind: 'link', text: '', title: `${title}. Anyone with it signs in as this user.`, url, copyLabel: SharingUsersList.COPY,
    });
  }

  _showNotice(text) {
    Object.assign(this._view.state.notice, { kind: 'text', text, title: '', url: '' });
  }

  async _copyNoticeLink() {
    const { notice } = this._view.state;
    if (!(await Clipboard.copyText(notice.url))) return;
    notice.copyLabel = SharingUsersList.COPIED;
    setTimeout(() => { notice.copyLabel = SharingUsersList.COPY; }, SharingUsersList.FLASH_MS);
  }
}
