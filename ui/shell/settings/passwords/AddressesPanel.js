import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SettingsListTemplates from '../SettingsListTemplates.js';
import PasswordsTemplates from './PasswordsTemplates.js';
import DeleteArming from './DeleteArming.js';

export default class AddressesPanel {
  static FIELD = '<label class="gs-vault-field"><span res-prop="label"></span>'
    + '<input type="text" class="form-input" spellcheck="false" res-prop="value"></label>';

  static EMPTY_EDITOR = { open: false, id: null, title: '', aiAccess: false, error: '' };

  constructor({ security = null } = {}) {
    this._security = security;
    this._profiles = [];
    this._fields = [];
    this._deleting = new DeleteArming({ onChange: () => this.render() });
    this._view = new ResonantView({
      templates: { ...PasswordsTemplates.TEMPLATES, addressField: AddressesPanel.FIELD },
      state: {
        offerAddresses: true,
        addresses: [],
        addressFields: [],
        editor: { ...AddressesPanel.EMPTY_EDITOR },
      },
      handlers: {
        setOffer: () => this._api.setOfferAddresses(this._view.state.offerAddresses),
        add: () => this.openEditor(null),
        cancel: () => this.closeEditor(),
        save: (_, event) => { event.preventDefault(); this._save(); },
        action: (entry) => this._act(entry),
      },
    });
  }

  install() {
    this._api = window.vaultAPI;
    const host = document.getElementById('gsAddrSection');
    if (!this._api || !host) return false;
    this._view.mount(host);
    document.addEventListener('settings:open', () => this.refresh());
    const tab = document.querySelector('.settings-tab[data-tab="passwords"]');
    if (tab) tab.addEventListener('click', () => this.refresh());
    return true;
  }

  async refresh() {
    try {
      const [status, items] = await Promise.all([this._api.status(), this._api.list()]);
      this._fields = (status && status.profileFields) || [];
      this._view.state.offerAddresses = !status || status.offerAddresses !== false;
      this._profiles = (Array.isArray(items) ? items : []).filter((i) => i.type === 'profile');
    } catch (_) {
      this._profiles = [];
    }
    this.render();
  }

  render() {
    if (!this._view.isMounted) return;
    this._view.set({ addresses: this._profiles.map((profile) => this._row(profile)) });
  }

  static summary(p) {
    const name = p.fullName || [p.givenName, p.familyName].filter(Boolean).join(' ');
    return [name, p.street, p.city, p.postalCode, p.email, p.phone].filter(Boolean).join(', ');
  }

  _row(profile) {
    return PasswordsTemplates.row({
      id: profile.id,
      site: profile.title || 'Address',
      tags: profile.aiAccess ? [PasswordsTemplates.tag('Assistant', '')] : [],
      user: AddressesPanel.summary(profile),
      hasSecret: false,
      actions: [
        SettingsListTemplates.action('edit', 'Edit', profile.id),
        PasswordsTemplates.deleteAction(profile.id, this._deleting.isArmed(profile.id)),
      ],
    });
  }

  static fieldRows(fields, profile) {
    return fields.map((field) => ({ key: field.key, label: field.label, value: (profile && profile[field.key]) || '' }));
  }

  openEditor(id) {
    const profile = id ? this._profiles.find((p) => p.id === id) : null;
    this._view.set({
      editor: {
        open: true,
        id: profile ? profile.id : null,
        title: profile ? profile.title || '' : '',
        aiAccess: !!(profile && profile.aiAccess),
        error: '',
      },
      addressFields: AddressesPanel.fieldRows(this._fields, profile),
    });
    this._view.flush();
    document.getElementById('gsAddrTitle').focus();
  }

  closeEditor() {
    this._view.set({ editor: { ...AddressesPanel.EMPTY_EDITOR } });
  }

  async _save() {
    const { editor, addressFields } = this._view.state;
    const aiAccess = editor.aiAccess === true;
    if (aiAccess && this._security && !(await this._security.request())) return;
    const data = { type: 'profile', id: editor.id || undefined, title: editor.title, aiAccess };
    for (const field of addressFields) data[field.key] = field.value;
    const res = await this._api.save(data);
    if (!res || !res.success) { editor.error = (res && res.error) || 'Could not save'; return; }
    this.closeEditor();
    await this.refresh();
  }

  async _act(entry) {
    if (entry.id === 'edit') { this.openEditor(entry.target); return; }
    if (entry.id !== 'delete' || !this._deleting.confirm(entry.target)) return;
    await this._api.remove(entry.target);
    await this.refresh();
  }
}
