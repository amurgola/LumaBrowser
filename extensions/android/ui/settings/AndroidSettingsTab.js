import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import DeviceRows from './DeviceRows.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';

export default class AndroidSettingsTab {
  static EXTENSION_ID = 'android';

  static REFRESH_MS = 2000;

  static CHECKBOXES = ['fitToFrame', 'relayNotifications', 'agentAccess', 'stopOnQuit'];

  static SETTINGS_HTML = `
    <div class="luma-field">
      <div class="luma-field-help" id="ext-android-sdk" role="status" res="sdkLine"></div>
    </div>
    <h3 class="luma-section-label">Devices</h3>
    <div id="ext-android-devices">
      <div class="luma-empty luma-empty--plain" res="emptyText" res-display="!hasDevices"></div>
      <div style="display: contents" res="devices" res-use="androidDevice" res-container></div>
    </div>
    <div class="luma-form-actions">
      ${UiParts.button({ label: 'New device', on: 'createDevice', id: 'ext-android-create', attrs: 'disabled: !canCreate' })}
      <span id="ext-android-status" role="status" aria-live="polite" res="statusText" res-style="statusError ? 'luma-form-err' : 'luma-muted'"></span>
    </div>
    <h3 class="luma-section-label">Settings</h3>
    <div class="luma-field">
      <label class="luma-check"><input type="checkbox" id="ext-android-fitToFrame" res="fitToFrame" res-onchange="res.saveSettings"> Size the device's screen to its tab</label>
    </div>
    <div class="luma-field">
      <label class="luma-check"><input type="checkbox" id="ext-android-relayNotifications" res="relayNotifications" res-onchange="res.saveSettings"> Send device notifications to the Hub</label>
    </div>
    <div class="luma-field">
      <label class="luma-check"><input type="checkbox" id="ext-android-agentAccess" res="agentAccess" res-onchange="res.saveSettings"> Let AI use Android devices</label>
      <div class="luma-field-help">The android_* tools, for chat and for outside agents. A chat asks before each action that changes something.</div>
    </div>
    <div class="luma-field">
      <label class="luma-check"><input type="checkbox" id="ext-android-stopOnQuit" res="stopOnQuit" res-onchange="res.saveSettings"> Shut devices down when LumaBrowser quits</label>
      <div class="luma-field-help">A device saves its state as it shuts down, so it is back in a few seconds.</div>
    </div>
    <div class="luma-field">
      <label class="luma-field-label" for="ext-android-gpuMode">Graphics</label>
      <select class="luma-field-select" id="ext-android-gpuMode" res="gpuMode" res-onchange="res.saveSettings">
        <option value="host">Graphics card</option>
        <option value="swiftshader_indirect">Processor only</option>
      </select>
      <div class="luma-field-help">Used the next time a device starts. Changing it makes that one start a full boot.</div>
    </div>
    <div class="luma-field">
      <label class="luma-field-label" for="ext-android-sdkPath">Android SDK folder</label>
      <input type="text" class="luma-field-input" id="ext-android-sdkPath" placeholder="Found automatically" autocomplete="off" res="sdkPath" res-onchange="res.saveSettings">
      <div class="luma-field-help">Only needed when the SDK is somewhere unusual.</div>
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
    this._container = context.slotManager.register('settings-tab', AndroidSettingsTab.EXTENSION_ID, AndroidSettingsTab.SETTINGS_HTML, {
      label: 'Android', tabId: AndroidSettingsTab.EXTENSION_ID, placement: 'tab', onActivate: () => this._load(),
    });
    if (!this._container) return;
    this._mountView();
    await this._load();
  }

  deactivate() {
    clearTimeout(this._refreshTimer);
  }

  static sdkLine(sdk) {
    if (!sdk.found) return 'The Android SDK was not found. Install Android Studio, or the SDK command-line tools with the emulator and a system image.';
    if (!sdk.hasEmulator) return `Android SDK at ${sdk.root}, but it has no emulator. Add "Android Emulator" with the SDK Manager.`;
    return `Android SDK at ${sdk.root}`;
  }

  _mountView() {
    const settings = Object.fromEntries(AndroidSettingsTab.CHECKBOXES.map((name) => [name, false]));
    this._view = new ResonantView({
      templates: DeviceRows.TEMPLATES,
      state: {
        sdkLine: '', emptyText: '', hasDevices: false, devices: [], canCreate: false, statusText: '', statusError: false,
        ...settings, gpuMode: 'host', sdkPath: '',
      },
      handlers: {
        createDevice: () => this._run('create', 'Making a new device...'),
        deviceAction: (button) => this._deviceAction(button.action, button.device),
        saveSettings: (_, event) => this._save(event.target),
      },
    }).mount(this._container).flush();
  }

  async _invoke(channel, ...args) {
    const reply = await this._ipc.invoke(`ext.${AndroidSettingsTab.EXTENSION_ID}.${channel}`, ...args);
    if (!reply || reply.success === false) throw new Error((reply && reply.error) || 'No answer from the app');
    return reply.data;
  }

  async _load() {
    clearTimeout(this._refreshTimer);
    try {
      this._show(await this._invoke('overview'));
    } catch (error) {
      this._say(error.message, true);
    }
  }

  _show(overview) {
    const settings = Object.fromEntries(AndroidSettingsTab.CHECKBOXES.map((name) => [name, !!overview.settings[name]]));
    const sdkPathField = this._container.querySelector('#ext-android-sdkPath');
    if (document.activeElement !== sdkPathField) settings.sdkPath = overview.settings.sdkPath || '';
    this._view.set({
      sdkLine: AndroidSettingsTab.sdkLine(overview.sdk),
      emptyText: overview.devices.length ? '' : DeviceRows.emptyText(overview.sdk),
      hasDevices: overview.devices.length > 0,
      devices: DeviceRows.rows(overview.devices, overview.sdk),
      canCreate: !!overview.sdk.found && overview.images.length > 0,
      gpuMode: overview.settings.gpuMode,
      ...settings,
    }).flush();
    if (overview.devices.some((device) => device.state === 'starting')) {
      this._refreshTimer = setTimeout(() => this._load(), AndroidSettingsTab.REFRESH_MS);
    }
  }

  async _save(field) {
    const state = this._view.state;
    const patch = { gpuMode: state.gpuMode, sdkPath: state.sdkPath };
    for (const name of AndroidSettingsTab.CHECKBOXES) patch[name] = !!state[name];
    const name = field && field.id ? field.id.replace('ext-android-', '') : '';
    if (name in patch) patch[name] = field.type === 'checkbox' ? !!field.checked : field.value;
    await this._run('saveSettings', '', patch);
  }

  _deviceAction(action, name) {
    const busy = { start: `Starting ${name}...`, stop: `Shutting ${name} down...`, open: '' }[action];
    return this._run(action, busy, name);
  }

  async _run(channel, busyText, ...args) {
    this._say(busyText);
    if (channel === 'start') this._refreshTimer = setTimeout(() => this._load(), AndroidSettingsTab.REFRESH_MS);
    try {
      await this._invoke(channel, ...args);
      this._say('');
    } catch (error) {
      this._say(error.message, true);
    }
    await this._load();
  }

  _say(text, isError = false) {
    if (this._view) this._view.set({ statusText: text, statusError: isError }).flush();
  }
}
