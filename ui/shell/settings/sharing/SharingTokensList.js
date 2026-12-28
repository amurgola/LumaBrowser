import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SettingsListTemplates from '../SettingsListTemplates.js';
import FoldGroups from '../general/FoldGroups.js';

export default class SharingTokensList {
  static FOLD_KEY = 'share-clients';
  static USAGE_TITLE = 'Total consumed by this client';

  constructor({ sharingApi, reload }) {
    this._api = sharingApi;
    this._reload = reload;
    this._host = document.getElementById('gsShareClients');
    this._view = new ResonantView({
      templates: { ...SettingsListTemplates.TEMPLATES, noTokens: SettingsListTemplates.empty('No clients paired yet.') },
      state: { tokens: [] },
      handlers: {
        action: (entry) => this._act(entry),
        revokeAll: () => this._revokeAll(),
      },
    });
  }

  install() {
    if (this._host) this._view.mount(this._host);
  }

  static countText(tokens) {
    const list = tokens || [];
    const revoked = list.filter((t) => t.revoked).length;
    const active = list.length - revoked;
    if (!list.length) return 'None yet';
    return revoked ? `${active} paired, ${revoked} revoked` : `${active} paired`;
  }

  render(tokens) {
    if (!this._view.isMounted) return;
    FoldGroups.summarize(SharingTokensList.FOLD_KEY, SharingTokensList.countText(tokens));
    this._view.set({ tokens: (tokens || []).map((token) => SharingTokensList._row(token)) });
  }

  static compact(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'k';
    return String(n);
  }

  static usageLine(u) {
    if (!u || (!u.totalTokens && !u.images && !u.videos)) return '';
    const parts = [];
    if (u.totalTokens) parts.push(`${SharingTokensList.compact(u.totalTokens)} tokens`);
    if (u.images) parts.push(`${u.images} image${u.images === 1 ? '' : 's'}`);
    if (u.videos) parts.push(`${u.videos} video${u.videos === 1 ? '' : 's'}`);
    return parts.join(', ');
  }

  static usageTitle(u) {
    const lines = Object.entries((u && u.models) || {}).map(([model, line]) => `${model}: ${SharingTokensList.usageLine(line) || 'nothing yet'}`);
    return lines.length ? lines.join('\n') : SharingTokensList.USAGE_TITLE;
  }

  static _row(token) {
    const usage = SharingTokensList.usageLine(token.usage);
    const metas = [];
    if (usage) metas.push(SettingsListTemplates.meta(usage, SharingTokensList.usageTitle(token.usage)));
    metas.push(SettingsListTemplates.meta(token.lastUsedAt ? `used ${new Date(token.lastUsedAt).toLocaleDateString()}` : 'never used'));
    const actions = [];
    if (!token.revoked) actions.push(SettingsListTemplates.action('revoke', 'Revoke', token.id));
    actions.push(SettingsListTemplates.action('remove', 'Remove', token.id));
    return {
      key: token.id,
      title: `${token.label}${token.revoked ? ' (revoked)' : ''}`,
      dim: token.revoked === true,
      metas,
      actions,
    };
  }

  async _act(entry) {
    if (entry.id === 'revoke') await this._api.revokeToken(entry.target);
    else if (entry.id === 'remove') await this._api.removeToken(entry.target);
    else return;
    this._reload();
  }

  async _revokeAll() {
    await this._api.revokeAllTokens();
    this._reload();
  }
}
