import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import HostRows from './HostRows.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';

export default class MoonlightSettingsTab {
  static EXTENSION_ID = 'moonlight';

  static REFRESH_MS = 1500;

  static CHECKBOXES = ['agentAccess', 'autoStart'];
  static NUMBERS = ['frameRate', 'bitrateKbps', 'port'];

  static SETTINGS_HTML = `
    <div class="luma-field">
      <div class="luma-field-help" id="ext-moonlight-relay" role="status" res="relayLine"></div>
    </div>
    <div class="luma-form-actions" res-display="canInstall">
      ${UiParts.button({ label: 'Install the helper', on: 'install', id: 'ext-moonlight-install' })}
    </div>
    <h3 class="luma-section-label">Computers</h3>
    <div id="ext-moonlight-hosts">
      <div class="luma-empty luma-empty--plain" res="emptyText" res-display="!hasHosts"></div>
      <div style="display: contents" res="hosts" res-use="moonlightHost" res-container></div>
    </div>
    <div class="luma-field">
      <label class="luma-field-label" for="ext-moonlight-address">Add a computer</label>
      <input type="text" class="luma-field-input" id="ext-moonlight-address" placeholder="Name or IP address" autocomplete="off">
      <div class="luma-field-help">It must be on and running Sunshine or Apollo. Pairing asks for a PIN once.</div>
    </div>
    <div class="luma-form-actions">
      ${UiParts.button({ label: 'Add', on: 'addHost', id: 'ext-moonlight-add', attrs: 'disabled: !canAdd' })}
      <span id="ext-moonlight-status" role="status" aria-live="polite" res="statusText" res-style="statusError ? 'luma-form-err' : 'luma-muted'"></span>
    </div>
    <h3 class="luma-section-label">Settings</h3>
    <div class="luma-field">
      <label class="luma-field-label" for="ext-moonlight-resolution">Picture size</label>
      <select class="luma-field-select" id="ext-moonlight-resolution" res="resolution" res-onchange="res.saveSettings">
        <option value="1280x720">1280 x 720</option>
        <option value="1920x1080">1920 x 1080</option>
        <option value="2560x1440">2560 x 1440</option>
        <option value="3840x2160">3840 x 2160</option>
      </select>
      <div class="luma-field-help">Used the next time a computer is opened. A host set to follow its client takes this as its screen size while it streams.</div>
    </div>
    <div class="luma-field">
      <label class="luma-field-label" for="ext-moonlight-frameRate">Frames a second</label>
      <select class="luma-field-select" id="ext-moonlight-frameRate" res="frameRate" res-onchange="res.saveSettings">
        <option value="30">30</option>
        <option value="60">60</option>
        <option value="120">120</option>
      </select>
    </div>
    <div class="luma-field">
      <label class="luma-field-label" for="ext-moonlight-bitrateKbps">Bitrate (kbps)</label>
      <input type="number" class="luma-field-input" id="ext-moonlight-bitrateKbps" min="500" max="150000" step="500" res="bitrateKbps" res-onchange="res.saveSettings">
    </div>
    <div class="luma-field">
      <label class="luma-check"><input type="checkbox" id="ext-moonlight-agentAccess" res="agentAccess" res-onchange="res.saveSettings"> Let AI use remote computers</label>
      <div class="luma-field-help">The moonlight_* tools, for chat and for outside agents. A chat asks before each action that changes something.</div>
    </div>
    <div class="luma-field">
      <label class="luma-check"><input type="checkbox" id="ext-moonlight-autoStart" res="autoStart" res-onchange="res.saveSettings"> Start the helper with LumaBrowser</label>
      <div class="luma-field-help">Kept tabs of remote computers then reconnect by themselves.</div>
    </div>
    <div class="luma-field">
      <label class="luma-field-label" for="ext-moonlight-port">Helper port</label>
      <input type="number" class="luma-field-input" id="ext-moonlight-port" min="1024" max="65535" res="port" res-onchange="res.saveSettings">
      <div class="luma-field-help">The helper answers on this computer only. Changing the port breaks the address of tabs that are already open or kept.</div>
    </div>
  `;

  constructor() {
    this._ipc = null;
    this._container = null;
    this._view = null;
    this._refreshTimer = null;
  }

  async activate(context) {
    this._ipc = context.ipcBridge;
    this._container = context.slotManager.register('settings-tab', MoonlightSettingsTab.EXTENSION_ID, MoonlightSettingsTab.SETTINGS_HTML, {
      label: 'Moonlight', tabId: MoonlightSettingsTab.EXTENSION_ID, placement: 'tab', onActivate: () => this._load({ refresh: true }),
    });
    if (!this._container) return;
    this._mountView();
    await this._load({ refresh: true });
  }

  deactivate() {
    clearTimeout(this._refreshTimer);
  }

  static relayLine(relay) {
    const helper = `moonlight-web-stream ${relay.version}`;
    if (relay.installing) return `Downloading the helper... ${Math.round(relay.progress * 100)}%`;
    if (!relay.installed) return `Streams run through a small helper, ${helper} (GPL-3.0, ${relay.projectUrl}). LumaBrowser downloads it from GitHub, about 12 MB, and runs it on this computer only.`;
    if (relay.running) return `Helper ${helper} is running on 127.0.0.1:${relay.port}.`;
    return relay.error ? `The helper did not start. ${relay.error}` : `Helper ${helper} is installed and starts when it is needed.`;
  }

  _mountView() {
    const switches = Object.fromEntries(MoonlightSettingsTab.CHECKBOXES.map((name) => [name, false]));
    this._view = new ResonantView({
      templates: HostRows.TEMPLATES,
      state: {
        relayLine: '', canInstall: false, emptyText: '', hasHosts: false, hosts: [], canAdd: false, statusText: '', statusError: false,
        ...switches, resolution: '1920x1080', frameRate: '60', bitrateKbps: '10000', port: '47821',
      },
      handlers: {
        install: () => this._run('install', 'Downloading the helper...'),
        addHost: () => this._addHost(),
        hostAction: (button) => this._hostAction(button),
        saveSettings: (_, event) => this._save(event.target),
      },
    }).mount(this._container).flush();
  }

  async _invoke(channel, ...args) {
    const reply = await this._ipc.invoke(`ext.${MoonlightSettingsTab.EXTENSION_ID}.${channel}`, ...args);
    if (!reply || reply.success === false) throw new Error((reply && reply.error) || 'No answer from the app');
    return reply.data;
  }

  async _load({ refresh = false } = {}) {
    clearTimeout(this._refreshTimer);
    try {
      this._show(await this._invoke('overview', { refresh }));
    } catch (error) {
      this._say(error.message, true);
    }
  }

  _show(overview) {
    const { relay, settings, hosts } = overview;
    const fields = {};
    for (const name of MoonlightSettingsTab.CHECKBOXES) fields[name] = !!settings[name];
    for (const name of ['resolution', ...MoonlightSettingsTab.NUMBERS]) {
      if (document.activeElement !== this._container.querySelector(`#ext-moonlight-${name}`)) fields[name] = String(settings[name]);
    }
    this._view.set({
      relayLine: MoonlightSettingsTab.relayLine(relay),
      canInstall: !relay.installed && !relay.installing,
      emptyText: hosts.length ? '' : HostRows.emptyText(relay),
      hasHosts: hosts.length > 0,
      hosts: HostRows.rows(hosts),
      canAdd: !!relay.installed,
      ...fields,
    }).flush();
    if (overview.checking || relay.installing) {
      this._refreshTimer = setTimeout(() => this._load(), MoonlightSettingsTab.REFRESH_MS);
    }
  }

  async _save(field) {
    const state = this._view.state;
    const patch = { resolution: state.resolution };
    for (const name of MoonlightSettingsTab.CHECKBOXES) patch[name] = !!state[name];
    for (const name of MoonlightSettingsTab.NUMBERS) patch[name] = Number(state[name]);
    const name = field && field.id ? field.id.replace('ext-moonlight-', '') : '';
    if (name in patch) patch[name] = MoonlightSettingsTab._valueOf(field, name);
    await this._run('saveSettings', '', patch);
  }

  static _valueOf(field, name) {
    if (field.type === 'checkbox') return !!field.checked;
    return MoonlightSettingsTab.NUMBERS.includes(name) ? Number(field.value) : field.value;
  }

  async _addHost() {
    const field = this._container.querySelector('#ext-moonlight-address');
    const address = field.value.trim();
    if (!address) return;
    if (await this._run('addHost', `Looking for ${address}...`, address)) field.value = '';
  }

  _hostAction(button) {
    const busy = { pair: 'Starting to pair...', wake: 'Waking it...', open: 'Connecting...' }[button.action] || '';
    const args = button.action === 'open' ? [button.host, button.app] : [button.host];
    return this._run(button.action, busy, ...args);
  }

  async _run(channel, busyText, ...args) {
    this._say(busyText);
    if (channel === 'install') this._refreshTimer = setTimeout(() => this._load(), MoonlightSettingsTab.REFRESH_MS);
    let worked = true;
    try {
      await this._invoke(channel, ...args);
      this._say('');
    } catch (error) {
      worked = false;
      this._say(error.message, true);
    }
    await this._load({ refresh: channel !== 'saveSettings' });
    return worked;
  }

  _say(text, isError = false) {
    if (this._view) this._view.set({ statusText: text, statusError: isError }).flush();
  }
}
