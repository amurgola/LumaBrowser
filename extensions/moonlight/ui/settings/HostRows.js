import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';

export default class HostRows {
  static STATES = { checking: 'Checking...', offline: 'Offline', free: 'On', busy: 'On, streaming' };

  static HOST = '<div class="luma-card"><div class="luma-card-top">'
    + '<div class="luma-card-main"><div class="luma-card-name" res-prop="label"></div><div class="luma-card-desc" res-prop="description"></div></div>'
    + '<div class="luma-form-actions" res-prop="actions" res-use="moonlightHostAction"></div>'
    + '</div></div>';

  static ACTION = UiParts.button({ labelProp: 'label', on: 'hostAction', small: true });

  static TEMPLATES = { moonlightHost: HostRows.HOST, moonlightHostAction: HostRows.ACTION };

  static rows(hosts) {
    return hosts.map((host) => ({
      key: String(host.id),
      label: String(host.name || host.id),
      description: HostRows.describe(host),
      actions: HostRows.actionsFor(host).map((action) => ({ ...action, key: `${action.action}:${action.app || ''}`, host: host.id })),
    }));
  }

  static emptyText(relay) {
    return relay.installed
      ? 'No computers yet. Add one by its name or address.'
      : 'Computers appear here once the helper is installed.';
  }

  static describe(host) {
    const pairing = host.pairing;
    if (pairing && pairing.state === 'waiting') {
      return pairing.pin ? `Enter the PIN ${pairing.pin} on the computer, in Sunshine's PIN page.` : 'Starting to pair...';
    }
    const state = HostRows.STATES[host.state] || host.state;
    const failed = pairing && pairing.state === 'failed' ? ` ${pairing.error}` : '';
    return `${host.paired ? '' : 'Not paired. '}${state}${failed}`;
  }

  static actionsFor(host) {
    const waiting = host.pairing && host.pairing.state === 'waiting';
    const actions = [];
    if (waiting && host.pairing.pinPageUrl) actions.push({ action: 'openPinPage', label: 'Open its PIN page' });
    if (!waiting && HostRows._isOn(host)) actions.push(...HostRows._whenOn(host));
    if (host.state === 'offline') actions.push({ action: 'wake', label: 'Wake' });
    actions.push({ action: 'removeHost', label: 'Remove' });
    return actions;
  }

  static _isOn(host) {
    return host.state === 'free' || host.state === 'busy';
  }

  static _whenOn(host) {
    if (!host.paired) return [{ action: 'pair', label: 'Pair' }];
    return host.apps.map((app) => ({ action: 'open', app: app.id, label: `Open ${app.title}` }));
  }
}
