import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';

export default class DeviceRows {
  static STATES = { running: 'Running', starting: 'Starting', stopped: 'Stopped' };

  static LABELS = { open: 'Open', start: 'Start', stop: 'Stop' };

  static DEVICE = '<div class="luma-card"><div class="luma-card-top">'
    + '<div class="luma-card-main"><div class="luma-card-name" res-prop="label"></div><div class="luma-card-desc" res-prop="description"></div></div>'
    + '<div class="luma-form-actions" res-prop="actions" res-use="androidDeviceAction"></div>'
    + '</div></div>';

  static ACTION = UiParts.button({ labelProp: 'label', on: 'deviceAction', small: true, attrs: 'disabled: disabled' });

  static TEMPLATES = { androidDevice: DeviceRows.DEVICE, androidDeviceAction: DeviceRows.ACTION };

  static rows(devices, sdk) {
    return devices.map((device) => ({
      key: String(device.name),
      label: String(device.label || device.name),
      description: DeviceRows.describe(device),
      actions: DeviceRows.actionsFor(device.state).map((action) => ({
        key: action, action, device: device.name, label: DeviceRows.LABELS[action], disabled: !sdk.hasEmulator,
      })),
    }));
  }

  static emptyText(sdk) {
    return sdk.found
      ? 'No devices yet. New device makes one from the newest Android image installed.'
      : 'Devices appear here once the Android SDK is installed.';
  }

  static describe(device) {
    const version = device.target ? device.target.replace('android-', 'Android ') : 'Android';
    return `${version}${device.playStore ? ', Google Play' : ''}. ${DeviceRows.STATES[device.state] || device.state}`;
  }

  static actionsFor(state) {
    if (state === 'running') return ['open', 'stop'];
    return state === 'starting' ? ['open'] : ['open', 'start'];
  }
}
