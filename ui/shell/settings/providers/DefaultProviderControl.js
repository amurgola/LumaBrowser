import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import DefaultProviderOptions from './DefaultProviderOptions.js';
import ImageDefaultRows from './ImageDefaultRows.js';

export default class DefaultProviderControl {
  static MARKUP = '<div class="provider-default-control">'
    + '<div class="provider-default-row gs-row">'
    + '<div class="gs-row-text">'
    + '<label class="gs-row-label" for="defaultProviderSelect">Default LLM</label>'
    + '<span class="gs-row-help">Used by extensions and slots set to "Use active provider (default)". Now: <strong id="defaultProviderActiveLabel" res="activeLabel"></strong>.</span>'
    + '</div>'
    + '<select class="form-select gs-input-select" id="defaultProviderSelect" res="activeKey" res-options="llmOptions" res-onchange="res.pickDefault">'
    + '<option value="none">None (disabled)</option></select>'
    + '</div>'
    + '<div res="roles" res-use="imageRole"></div>'
    + '</div>';

  constructor({ log, feedback, rerender, pingChat }) {
    this._log = log;
    this._feedback = feedback;
    this._rerender = rerender;
    this._pingChat = pingChat;
    this._options = [];
    this._view = new ResonantView({
      markup: DefaultProviderControl.MARKUP,
      templates: { imageRole: ImageDefaultRows.TEMPLATE },
      state: { activeKey: 'none', activeLabel: 'None', llmOptions: [], roles: [] },
      handlers: {
        pickDefault: (item, event) => this._pickDefault(event.target),
        pickServer: (role) => this._pickServer(role),
        pickImageModel: (role, event) => this._pickImageModel(role, event.target),
      },
    });
  }

  render(host, { configs, activeKey, imageCfg }) {
    if (!host) return;
    if (!this._view.isMounted) this._view.mount(host);
    this._options = DefaultProviderOptions.build(configs);
    const key = activeKey || 'none';
    this._view.set({
      llmOptions: this._options,
      activeKey: key,
      activeLabel: DefaultProviderOptions.labelFor(key, this._options),
      roles: ImageDefaultRows.rows(imageCfg),
    });
    this._view.flush();
  }

  async _pickDefault(select) {
    const key = this._view.state.activeKey;
    const label = DefaultProviderOptions.labelFor(key, this._options);
    try {
      await window.electronAPI.saveLlmProviderConfig({ provider: key });
      this._view.state.activeLabel = label;
      this._log.add(`Default LLM provider set to ${label}`, 'success');
      this._pingChat();
      this._feedback.markSaved(select, true);
    } catch (e) {
      this._feedback.markSaved(select, false, 'Could not set the default provider: ' + e.message);
    }
  }

  async _pickServer(role) {
    try {
      await window.imageServersAPI.setActiveServer(role.roleKey, role.active);
      this._log.add(`Default ${DefaultProviderControl._roleLabel(role.roleKey)} set to ${DefaultProviderControl._labelOf(role.serverOptions, role.active)}`, 'success');
      await this._rerender();
    } catch (e) {
      this._feedback.toast('Could not set the image server: ' + e.message, 'bad');
    }
  }

  static _roleLabel(role) {
    if (role === 'image-edit') return 'image editor';
    return role === 'image-video' ? 'video generation' : 'image generation';
  }

  async _pickImageModel(role, select) {
    const name = DefaultProviderControl._labelOf(role.modelOptions, role.model);
    try {
      const r = role.remote
        ? await window.imageServersAPI.setRemoteServerModel(role.serverId, role.model || null)
        : await window.imageServersAPI.setLocalServerModel(role.modelField, role.model);
      if (r && r.success === false) throw new Error(r.error || 'failed');
      this._log.add(role.remote ? `Shared image server model set to ${name}` : `Local image model set to ${name}`, 'success');
      this._feedback.markSaved(select, true);
    } catch (e) {
      const what = role.remote ? 'shared image model' : 'local image model';
      this._feedback.markSaved(select, false, `Could not set the ${what}: ${e.message}`);
    }
  }

  static _labelOf(options, value) {
    const label = DefaultProviderControl._findLabel(options, value);
    return label === null ? value : label;
  }

  static _findLabel(options, value) {
    for (const option of options || []) {
      const label = Array.isArray(option.options) ? DefaultProviderControl._findLabel(option.options, value) : (option.value === value ? option.label : null);
      if (label !== null) return label;
    }
    return null;
  }
}
