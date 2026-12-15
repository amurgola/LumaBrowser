import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import SettingsListTemplates from '../SettingsListTemplates.js';
import CopyButton from '../CopyButton.js';

export default class ApiKeysList {
  static UNTITLED = 'Untitled key';
  static COPIED = 'Copied';
  static COPY_FAILED = 'Could not copy the key';

  static REVEAL = 'revealKey';
  static COPY = 'copyKey';
  static REFRESH = 'refreshKey';
  static DELETE = 'deleteKey';

  static ROW = '<div class="api-sec-key-row gs-item-card">'
    + '<div class="gs-item-row">'
    + '<input type="text" class="form-input" aria-label="Key label" res-prop="label" res-onchange="res.renameKey">'
    + '<span class="gs-item-meta" res-prop="createdText"></span>'
    + '</div>'
    + '<div class="gs-item-row">'
    + '<code class="gs-item-code is-masked" res-prop="valueText"></code>'
    + '<span class="gs-item-slot" res-prop="actions" res-use="settingsAction"></span>'
    + '</div>'
    + '<div class="gs-inline-error" res-prop="error" res-display="error"></div>'
    + '</div>';

  static TEMPLATES = {
    apiKeyRow: ApiKeysList.ROW,
    noApiKeys: SettingsListTemplates.empty('No keys yet. Create one below.'),
  };

  static STATE = { apiKeys: [], keyLabel: '', revealValue: '', revealCopyLabel: 'Copy' };

  constructor({ api, feedback }) {
    this._api = api;
    this._feedback = feedback;
    this._view = null;
  }

  static masked(k) {
    return { ...k, key: (k.key && k.key.length > 12) ? `${k.key.slice(0, 6)}...${k.key.slice(-4)}` : '******' };
  }

  handlers() {
    return {
      createKey: () => this._create(),
      renameKey: (row, event) => this._rename(row, event.target),
      copyNewKey: () => this._copyNewKey(),
      dismissReveal: () => this.hideReveal(),
    };
  }

  act(entry) {
    const row = this._rows().find((candidate) => candidate.id === entry.target);
    if (!row) return;
    if (entry.id === ApiKeysList.REVEAL) this._toggleReveal(row);
    else if (entry.id === ApiKeysList.COPY) this._copyKey(row, entry);
    else if (entry.id === ApiKeysList.REFRESH) this._refreshKey(row);
    else if (entry.id === ApiKeysList.DELETE) this._deleteKey(row);
  }

  attach(view) {
    this._view = view;
  }

  render(keys) {
    if (!this._view) return;
    this._view.set({ apiKeys: (keys || []).map((k) => ApiKeysList.row(k)) });
  }

  static row(k) {
    return {
      key: k.id,
      id: k.id,
      label: k.label,
      masked: k.key,
      createdText: new Date(k.createdAt).toLocaleDateString(),
      valueText: k.key,
      revealed: false,
      actions: [
        SettingsListTemplates.action(ApiKeysList.REVEAL, 'Reveal', k.id),
        SettingsListTemplates.action(ApiKeysList.COPY, 'Copy', k.id),
        SettingsListTemplates.action(ApiKeysList.REFRESH, 'Refresh', k.id),
        SettingsListTemplates.action(ApiKeysList.DELETE, 'Delete', k.id),
      ],
      error: '',
    };
  }

  hideReveal() {
    if (this._view) this._view.set({ revealValue: '' });
  }

  maskAll() {
    if (!this._view) return;
    for (const row of this._view.state.apiKeys) ApiKeysList._mask(row);
    this.hideReveal();
  }

  static _mask(row) {
    row.valueText = row.masked;
    row.revealed = false;
    ApiKeysList._revealEntry(row).label = 'Reveal';
  }

  static _revealEntry(row) {
    return row.actions.find((entry) => entry.id === ApiKeysList.REVEAL);
  }

  _rows() {
    return this._view.state.apiKeys;
  }

  async _create() {
    const label = (this._view.state.keyLabel || '').trim() || ApiKeysList.UNTITLED;
    const result = await this._api.createKey(label);
    if (result && result.success && result.key) {
      this._rows().push(ApiKeysList.row(ApiKeysList.masked(result.key)));
      this._view.set({ keyLabel: '', revealValue: result.key.key });
    } else {
      this._feedback.toast((result && result.error) || 'Could not create the API key', 'bad');
    }
  }

  static async _fetchValue(id) {
    const r = await window.ipcBridge.invoke('core.settings.apiSecurity.revealKey', id);
    if (!r || !r.success) throw new Error((r && r.error) || 'Could not read the key');
    return r.key;
  }

  async _toggleReveal(row) {
    if (row.revealed) { ApiKeysList._mask(row); return; }
    try {
      row.valueText = await ApiKeysList._fetchValue(row.id);
      row.revealed = true;
      ApiKeysList._revealEntry(row).label = 'Hide';
      row.error = '';
    } catch (err) { row.error = err.message; }
  }

  async _copyKey(row, entry) {
    try {
      const value = await ApiKeysList._fetchValue(row.id);
      const copied = await CopyButton.flash(entry, 'label', value, ApiKeysList.COPIED);
      row.error = copied ? '' : ApiKeysList.COPY_FAILED;
    } catch (err) { row.error = err.message; }
  }

  async _copyNewKey() {
    const value = this._view.state.revealValue;
    if (value) await CopyButton.flash(this._view.state, 'revealCopyLabel', value);
  }

  async _refreshKey(row) {
    if (!(await Dialogs.confirm('Generate a new value for this key? The old value stops working immediately.', { okLabel: 'Generate' }))) return;
    const result = await this._api.refreshKey(row.id);
    if (result && result.success && result.key) {
      const fresh = ApiKeysList.row(ApiKeysList.masked(result.key));
      const index = this._rows().findIndex((candidate) => candidate.id === row.id);
      if (index !== -1) this._rows().set(index, fresh);
      this._view.set({ revealValue: result.key.key });
    } else {
      row.error = (result && result.error) || 'Could not refresh the key';
    }
  }

  async _deleteKey(row) {
    const msg = `Delete key "${row.label}"? Clients using it lose access immediately. This cannot be undone.`;
    if (!(await Dialogs.confirm(msg, { okLabel: 'Delete', danger: true }))) return;
    const result = await this._api.deleteKey(row.id);
    if (result && result.success) {
      const index = this._rows().findIndex((candidate) => candidate.id === row.id);
      if (index !== -1) this._rows().splice(index, 1);
    } else {
      row.error = (result && result.error) || 'Could not delete the key';
    }
  }

  async _rename(row, input) {
    const result = await this._api.updateKeyLabel(row.id, (row.label || '').trim() || ApiKeysList.UNTITLED);
    if (result && result.success && result.key) {
      row.label = result.key.label;
      this._feedback.markSaved(input, true);
    } else {
      this._feedback.markSaved(input, false, (result && result.error) || 'Could not rename the key');
    }
  }
}
