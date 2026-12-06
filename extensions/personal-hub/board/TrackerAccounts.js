const BoardService = require('./BoardService');

class TrackerAccounts {
  static KIND = 'clickup';
  static STORE_KEY = 'board.trackerAccounts';
  static ME = 'me';
  static NO_TOKEN = 'The Hub has no ClickUp token yet.';
  static OUT_OF_REACH = 'The ClickUp token the Hub has cannot see this workspace: it belongs to another ClickUp account. Create an API token in this workspace (Settings > Apps) and paste it under Settings > Hub > Task trackers.';

  constructor({ board, secrets, held, provider, db, emit = () => {}, fetchImpl = null }) {
    this._board = board;
    this._secrets = secrets;
    this._held = held;
    this._provider = provider;
    this._db = db;
    this._emit = emit;
    this._fetchImpl = fetchImpl;
    this._unreadable = new Set();
  }

  async hold(token, { teamId = '' } = {}) {
    const user = await this._provider.identify({ token, fetchImpl: this._fetchImpl });
    const updated = await this._rekey(String(user.id), token);
    this._held.hold(token, { accountId: user.id, account: user.username || user.email, teamId });
    this._changed();
    return { user, updated };
  }

  async holdFor(teamId) {
    const tokens = this._tokens();
    for (const token of tokens) {
      const team = await this._teamOf(token, teamId);
      if (team) return { ...(await this.hold(token, { teamId })), team };
    }
    throw new Error(tokens.length ? TrackerAccounts.OUT_OF_REACH : TrackerAccounts.NO_TOKEN);
  }

  held() {
    return this._held.info();
  }

  connected() {
    return !!this.held() || this.trackers().length > 0;
  }

  async covers(teamId) {
    const held = this.held();
    if (held && held.teamId === String(teamId)) return true;
    for (const tracker of this.trackers()) {
      const account = await this.describe(tracker);
      if (!account || account.teamIds.includes(String(teamId))) return true;
    }
    return false;
  }

  discard() {
    this._held.clear();
    this._changed();
  }

  trackers() {
    return this._board.listSources().filter((source) => source.kind === TrackerAccounts.KIND);
  }

  async describe(source) {
    const known = this._known(source);
    if (known) return known;
    if (this._unreadable.has(source.id)) return null;
    try {
      const account = await this._ask(source);
      this._remember(source, account);
      return account;
    } catch (_) {
      this._unreadable.add(source.id);
      return null;
    }
  }

  _changed() {
    this._emit('board.changed', { reason: 'held-token' });
  }

  async _rekey(accountId, token) {
    let updated = 0;
    for (const source of this.trackers()) {
      const secretId = BoardService.tokenId(source.id);
      if (this._secrets.get(secretId) === token || (await this._accountId(source)) !== accountId) continue;
      this._secrets.set(secretId, token);
      this._unreadable.delete(source.id);
      updated += 1;
    }
    return updated;
  }

  _tokens() {
    const stored = this.trackers().map((source) => this._secrets.get(BoardService.tokenId(source.id)));
    return [...new Set([this._held.token(), ...stored].filter(Boolean))];
  }

  async _teamOf(token, teamId) {
    try {
      const teams = await this._provider.teams({ token, fetchImpl: this._fetchImpl });
      return teams.find((team) => String(team.id) === String(teamId)) || null;
    } catch (_) {
      return null;
    }
  }

  async _accountId(source) {
    const config = source.config || {};
    const mine = !config.assignee || String(config.assignee).trim().toLowerCase() === TrackerAccounts.ME;
    if (mine && config.assigneeId) return String(config.assigneeId);
    const account = await this.describe(source);
    return account ? account.id : null;
  }

  async _ask(source) {
    const token = this._secrets.get(BoardService.tokenId(source.id));
    if (!token) throw new Error('The tracker has no token.');
    const found = await this._provider.workspaces({ token, listIds: TrackerAccounts._listIds(source), fetchImpl: this._fetchImpl });
    return { id: String((found.user && found.user.id) || ''), teamIds: (found.teamIds || []).map(String) };
  }

  _known(source) {
    const stored = this._stored()[source.id];
    return stored && stored.lists === TrackerAccounts._listKey(source) ? { id: stored.id, teamIds: stored.teamIds } : null;
  }

  _remember(source, account) {
    const stored = this._stored();
    const kept = {};
    for (const tracker of this.trackers()) {
      if (stored[tracker.id]) kept[tracker.id] = stored[tracker.id];
    }
    kept[source.id] = { ...account, lists: TrackerAccounts._listKey(source) };
    this._db.set(TrackerAccounts.STORE_KEY, kept);
  }

  _stored() {
    const stored = this._db.get(TrackerAccounts.STORE_KEY, null);
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  }

  static _listIds(source) {
    return ((source.config && source.config.listIds) || []).map(String);
  }

  static _listKey(source) {
    return TrackerAccounts._listIds(source).sort().join(',');
  }
}

module.exports = TrackerAccounts;
