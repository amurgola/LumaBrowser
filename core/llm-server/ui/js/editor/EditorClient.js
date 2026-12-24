const CAPABILITIES_MS = 15000;

export default class EditorClient {
  static _shared = null;

  static shared() {
    if (!EditorClient._shared) EditorClient._shared = new EditorClient();
    return EditorClient._shared;
  }

  constructor(base = new URL('/api/editor/', window.location.href), fetchImpl = (...args) => window.fetch(...args), now = () => Date.now()) {
    this._base = base;
    this._fetch = fetchImpl;
    this._now = now;
    this._capabilities = null;
    this._watchers = new Set();
  }

  capabilities() {
    const kept = this._capabilities;
    if (kept && this._now() - kept.at < CAPABILITIES_MS) return kept.answer;
    const answer = this._call('GET', 'capabilities');
    this._capabilities = { at: this._now(), answer };
    answer.catch(() => { if (this._capabilities && this._capabilities.answer === answer) this._capabilities = null; });
    return answer;
  }

  async chooseAi(changes) {
    this._capabilities = null;
    const capabilities = await this._call('PUT', 'capabilities', changes);
    for (const listener of [...this._watchers]) listener(capabilities);
    return capabilities;
  }

  watch(listener) {
    this._watchers.add(listener);
    return () => this._watchers.delete(listener);
  }

  models() {
    return this._call('GET', 'models');
  }

  runTool(name, context, args, signal) {
    return this._call('POST', `tools/${encodeURIComponent(name)}`, { context, args }, signal);
  }

  selectionActions(context) {
    return this._call('POST', 'actions', { context });
  }

  searchMentions(query, context) {
    return this._call('POST', 'mentions', { query, context });
  }

  mentionContext(item, context) {
    return this._call('POST', 'mentions/context', { item, context });
  }

  async _call(method, path, body, signal) {
    const init = { method, signal };
    if (body !== undefined) Object.assign(init, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const response = await this._fetch(new URL(path, this._base), init);
    const reply = await response.json().catch(() => null);
    if (!reply || reply.success === false) throw new Error((reply && reply.error) || `The app answered ${response.status}`);
    return reply.data;
  }
}
