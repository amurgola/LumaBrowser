import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class SharingFirewall {
  static RECHECK_MS = 600;
  static NOTE = 'If other devices cannot connect, your OS firewall may be blocking incoming connections.';
  static BUTTON = 'Allow through firewall';

  constructor({ sharingApi }) {
    this._api = sharingApi;
    this._host = document.getElementById('gsShareFirewallRow');
    this._view = new ResonantView({
      state: { firewall: { note: SharingFirewall.NOTE, status: '', statusClass: 'gs-row-help', busy: false, buttonText: SharingFirewall.BUTTON } },
      handlers: { allow: () => this._allow() },
    });
  }

  install() {
    if (!this._host) return;
    this._view.mount(this._host);
    if (this._api.firewallAllow) this.refresh();
  }

  static statusFor(s) {
    if (s.platform === 'win32' && s.ruleInstalled === true && !s.publicNetwork) return ['Allowed', 'luma-badge ok'];
    if (s.publicNetwork) return ['Blocked: network profile is Public', 'luma-badge warn'];
    return ['', ''];
  }

  async refresh() {
    if (!this._view.isMounted || !this._api.firewallStatus) return;
    try {
      const s = await this._api.firewallStatus();
      if (!s) return;
      if (s.advice) this._firewall().note = s.advice;
      this._setStatus(...SharingFirewall.statusFor(s));
    } catch (_) {}
  }

  _firewall() {
    return this._view.state.firewall;
  }

  async _allow() {
    if (!this._api.firewallAllow) return;
    const firewall = this._firewall();
    firewall.busy = true;
    firewall.buttonText = 'Requesting...';
    this._setStatus('', '');
    try {
      const r = await this._api.firewallAllow();
      if (r && r.success) this._setStatus('Allowed', 'luma-badge ok');
      else if (r && r.manual) this._setStatus(r.manual, 'gs-row-help');
      else this._setStatus((r && r.error) || 'Could not update the firewall.', 'gs-inline-error');
    } catch (e) {
      this._setStatus((e && e.message) || 'Failed.', 'gs-inline-error');
    } finally {
      firewall.busy = false;
      firewall.buttonText = SharingFirewall.BUTTON;
      setTimeout(() => this.refresh(), SharingFirewall.RECHECK_MS);
    }
  }

  _setStatus(text, className) {
    const firewall = this._firewall();
    firewall.status = text;
    firewall.statusClass = className;
  }
}
