import CopyFlash from '../CopyFlash.js';
import StatusLine from '../StatusLine.js';

export default class HostFixActions {
  static RECOVER_REPROBE_MS = 3000;

  static ASPM_REPROBE_MS = 1500;

  constructor({ api, reload }) {
    this._api = api;
    this._reload = reload;
  }

  async recoverGpu(device) {
    const status = StatusLine.on(device);
    if (!device.instanceId) { status('bad', 'Missing device instance ID.'); return; }
    if (!this._api || !this._api.recoverDisplayDevice) { status('bad', 'recoverDisplayDevice is unavailable.'); return; }
    device.busy = true;
    status('working', 'Approve the Windows admin prompt. Recovery then escalates (device → PCIe port) and can take up to a minute: don\'t click again.');
    await this._attempt(device, () => this._api.recoverDisplayDevice(device.instanceId), 'Recovery failed.', (res) => {
      status('ok', `Recovered via ${res.method || 'device restart'}: re-probing…`);
      setTimeout(() => this._reload(), HostFixActions.RECOVER_REPROBE_MS);
    });
  }

  async setAspmOff(prevent) {
    const status = StatusLine.on(prevent);
    if (!this._api || !this._api.setPcieAspmOff) { status('bad', 'setPcieAspmOff is unavailable.'); return; }
    prevent.busy = true;
    status('working', 'Applying…');
    await this._attempt(prevent, () => this._api.setPcieAspmOff(), 'Could not change the power setting.', () => {
      status('ok', 'PCIe link power saving disabled. This persists across reboots: re-probing…');
      setTimeout(() => this._reload(), HostFixActions.ASPM_REPROBE_MS);
    });
  }

  async applyPathFix(hint) {
    const status = StatusLine.on(hint);
    if (!hint.directory) { status('bad', 'Missing target directory.'); return; }
    if (!this._api || !this._api.addNvidiaSmiToPath) { status('bad', 'llmDiagAPI.addNvidiaSmiToPath is unavailable.'); return; }
    hint.busy = true;
    status('', 'Updating user PATH…');
    await this._attempt(hint, () => this._api.addNvidiaSmiToPath(hint.directory), 'PATH update failed.', (res) => this._pathFixed(res, hint));
  }

  copyCommand(hint) {
    if (!hint.command) return Promise.resolve(false);
    return CopyFlash.copy(hint, 'copyLabel', hint.command);
  }

  dismissPathHint() {
    if (this._api && this._api.dismissNvidiaSmiPathHint) this._api.dismissNvidiaSmiPathHint().then(() => this._reload());
  }

  async _pathFixed(res, hint) {
    const status = StatusLine.on(hint);
    if (res.status === 'already-present') {
      status('ok', 'PATH already contains the nvidia-smi directory. The diagnostic still showed up because this Electron process didn\'t inherit PATH correctly from Windows: we can\'t fix that from PowerShell, but the cached absolute path keeps everything working. Click "Don\'t show again" to stop the banner.');
      hint.busy = false;
      return;
    }
    status('ok', 'Added to user PATH: re-probing…');
    await this._reload();
  }

  async _attempt(target, call, failure, onSuccess) {
    const status = StatusLine.on(target);
    try {
      const res = await call();
      if (!res || !res.success) {
        status('bad', (res && res.error) || failure);
        target.busy = false;
        return;
      }
      await onSuccess(res);
    } catch (err) {
      status('bad', err.message || 'Unexpected failure');
      target.busy = false;
    }
  }
}
