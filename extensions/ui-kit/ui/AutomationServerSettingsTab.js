import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import Debounce from './Debounce.js';
import ExtensionIpc from './ExtensionIpc.js';
import SavedBadge from './SavedBadge.js';

export default class AutomationServerSettingsTab {
  static DEFAULT_HOST = '127.0.0.1';

  static TYPING_SAVE_MS = 500;

  static EXTENSION_ID = null;
  static LABEL = null;
  static SERVER_NOUN = null;
  static ID_PREFIX = null;
  static DEFAULT_PORT = null;
  static SETTINGS_HTML = null;

  static markup({ ids, defaultPort, clients = '', hostHelp, portHelp, moreFields = '', fallbackHelp, checks }) {
    const field = AutomationServerSettingsTab.field;
    const check = (id, name, label) => '<div class="luma-field"><label class="luma-check">'
      + `<input type="checkbox" id="${ids}-${id}" res="${name}" res-onchange="res.save"> ${label}</label></div>`;
    return '<div class="luma-field"><div class="ext-status-row">'
      + `<span class="luma-dot" id="${ids}-status" res-style="running ? 'ok' : ''"></span>`
      + `<span id="${ids}-statusText" res="statusText"></span><span class="ext-layout-spacer"></span>`
      + UiParts.button({ labelVar: 'startLabel', on: 'start', tone: 'primary', small: true, id: `${ids}-startBtn`, attrs: 'disabled: !canStart' })
      + UiParts.button({ labelVar: 'stopLabel', on: 'stop', small: true, id: `${ids}-stopBtn`, attrs: 'disabled: !canStop' })
      + `</div><div class="luma-field-help" id="${ids}-endpoint" res="endpoint" res-display="endpoint"></div></div>`
      + (clients ? `<div class="luma-field"><div class="luma-field-help">${clients}</div></div>` : '')
      + field({ id: `${ids}-host`, name: 'host', label: 'Host', placeholder: AutomationServerSettingsTab.DEFAULT_HOST, help: hostHelp })
      + field({ id: `${ids}-port`, name: 'port', label: 'Port', placeholder: defaultPort, help: portHelp, type: 'number', attributes: 'min="1" max="65535"' })
      + moreFields
      + check('autostart', 'autostart', 'Start automatically when LumaBrowser launches')
      + '<hr class="ext-divider"><h3 class="luma-section-label">LLM fallback defaults</h3>'
      + `<div class="luma-field-help">${fallbackHelp}</div>`
      + check('fb-enabled', 'fallbackOn', checks.enabled)
      + check('fb-find', 'retryFind', checks.find)
      + check('fb-click', 'retryClick', checks.click)
      + '<div class="luma-field-help">Changes save automatically.</div>';
  }

  static field({ id, name, label, placeholder = '', help, type = 'text', attributes = '' }) {
    return `<div class="luma-field"><label class="luma-field-label" for="${id}">${label}</label>`
      + `<input type="${type}" class="luma-field-input" id="${id}" placeholder="${placeholder}" ${attributes} res="${name}" `
      + `res-oninput="res.typed" res-onchange="res.save"><div class="luma-field-help">${help}</div></div>`;
  }

  constructor() {
    this._invoke = null;
    this._container = null;
    this._view = null;
  }

  _endpointText(_status) {
    throw new Error(`${this.constructor.name} must implement _endpointText`);
  }

  _moreValues(_settings) {
    return {};
  }

  _morePatch(_state) {
    return {};
  }

  async activate(context) {
    this.deactivate();
    this._invoke = ExtensionIpc.invoker(context.ipcBridge, this.constructor.EXTENSION_ID);
    this._container = this._registerTab(context.slotManager);
    if (!this._container) return;
    this._view = this._buildView().mount(this._container).flush();
    await this._refresh();
  }

  deactivate() {
    this._container = null;
    this._view = null;
  }

  _registerTab(slotManager) {
    const tab = this.constructor;
    return slotManager.register('settings-tab', tab.EXTENSION_ID, tab.SETTINGS_HTML, {
      label: tab.LABEL,
      tabId: tab.EXTENSION_ID,
      onActivate: () => this._refresh(),
    });
  }

  _buildView() {
    return new ResonantView({
      state: {
        running: false, canStart: false, canStop: false, startLabel: 'Start', stopLabel: 'Stop', endpoint: '',
        statusText: `${this.constructor.SERVER_NOUN}: checking...`, ...this._values({}),
      },
      handlers: {
        start: () => this._switch('start', { canStart: false, startLabel: 'Starting' }),
        stop: () => this._switch('stop', { canStop: false, stopLabel: 'Stopping' }),
        typed: Debounce.wrap(() => this._save(), AutomationServerSettingsTab.TYPING_SAVE_MS),
        save: () => this._save(),
      },
    });
  }

  async _switch(channel, busy) {
    this._view.set(busy).flush();
    try {
      await this._invoke(channel);
    } finally {
      if (this._view) this._view.set({ startLabel: 'Start', stopLabel: 'Stop' });
      await this._refresh();
    }
  }

  async _save() {
    if (!this._view) return;
    await this._invoke('settings.set', this._patch());
    if (this._container) SavedBadge.flash(this._container.querySelector(`#${this.constructor.ID_PREFIX}-statusText`));
  }

  _patch() {
    const state = this._view.state;
    return {
      host: state.host || AutomationServerSettingsTab.DEFAULT_HOST,
      port: Number(state.port) || this.constructor.DEFAULT_PORT,
      ...this._morePatch(state),
      enabled: state.autostart,
      fallback: { defaultEnabled: state.fallbackOn, onFindFail: state.retryFind, onClickIntercepted: state.retryClick },
    };
  }

  async _refresh() {
    if (!this._view) return;
    let status = null;
    try {
      status = await this._invoke('status');
    } catch (_) {}
    if (!this._view) return;
    this._view.set(status ? this._statusValues(status) : { statusText: `${this.constructor.SERVER_NOUN}: unavailable` }).flush();
  }

  _statusValues(status) {
    const running = !!status.running;
    const failure = !running && status.lastError ? `Could not start: ${status.lastError}` : '';
    return {
      running, canStart: !running, canStop: running,
      statusText: `${this.constructor.SERVER_NOUN}: ${running ? 'running' : 'stopped'}`,
      endpoint: running ? this._endpointText(status) : failure,
      ...this._values(status.settings || {}),
    };
  }

  _values(settings) {
    const fallback = settings.fallback || {};
    return {
      host: settings.host || AutomationServerSettingsTab.DEFAULT_HOST,
      port: settings.port || this.constructor.DEFAULT_PORT,
      autostart: !!settings.enabled,
      fallbackOn: !!fallback.defaultEnabled,
      retryFind: fallback.onFindFail !== false,
      retryClick: fallback.onClickIntercepted !== false,
      ...this._moreValues(settings),
    };
  }
}
