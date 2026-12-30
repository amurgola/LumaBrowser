class RelayClient {
  static COOKIE = 'mlSession';
  static REQUEST_MS = 20000;
  static PROBE_MS = 2000;
  static PAIR_MS = 5 * 60 * 1000;
  static PAIR_REFUSED = 'The host did not accept the pairing. Start it again and enter the new PIN on the host.';

  constructor({ origin, account, fetch = (...args) => globalThis.fetch(...args) }) {
    this._origin = origin;
    this._account = account;
    this._fetch = fetch;
    this._token = null;
  }

  async isAnswering() {
    try {
      await this._fetch(`${this._origin()}/api/authenticate`, { signal: AbortSignal.timeout(RelayClient.PROBE_MS) });
      return true;
    } catch (_) {
      return false;
    }
  }

  async sessionToken() {
    return this._token || this.signIn();
  }

  async signIn() {
    const response = await this._fetch(`${this._origin()}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(this._account.read()),
      signal: AbortSignal.timeout(RelayClient.REQUEST_MS),
    });
    if (!response.ok) throw new Error(`The relay refused the sign-in (${response.status}).`);
    this._token = RelayClient._tokenIn(response);
    return this._token;
  }

  forgetSession() {
    this._token = null;
  }

  async hosts(onHost) {
    const response = await this._send('GET', '/api/hosts');
    await RelayClient._eachLine(response, (line) => {
      for (const host of line.hosts || [line]) onHost(host);
    });
  }

  async host(hostId) {
    return (await this._json('GET', '/api/host', { query: { host_id: hostId } })).host;
  }

  async addHost(address, httpPort = null) {
    return (await this._json('POST', '/api/host', { body: { address, http_port: httpPort } })).host;
  }

  async removeHost(hostId) {
    await this._send('DELETE', '/api/host', { query: { host_id: hostId } });
  }

  async apps(hostId) {
    return (await this._json('GET', '/api/apps', { query: { host_id: hostId } })).apps;
  }

  async wake(hostId) {
    await this._send('POST', '/api/host/wake', { body: { host_id: hostId } });
  }

  async quitApp(hostId) {
    await this._send('POST', '/api/host/cancel', { body: { host_id: hostId } });
  }

  async pair(hostId, onPin) {
    const response = await this._send('POST', '/api/pair', { body: { host_id: hostId }, timeoutMs: RelayClient.PAIR_MS });
    let paired = null;
    await RelayClient._eachLine(response, (line) => {
      if (line && line.Pin) onPin(String(line.Pin));
      else if (line && line.Paired) paired = line.Paired;
      else throw new Error(RelayClient.PAIR_REFUSED);
    });
    if (!paired) throw new Error(RelayClient.PAIR_REFUSED);
    return paired;
  }

  async _json(method, path, options) {
    return (await this._send(method, path, options)).json();
  }

  async _send(method, path, options = {}) {
    const first = await this._request(method, path, options, await this.sessionToken());
    if (first.status !== 401) return RelayClient._okOrThrow(first);
    return RelayClient._okOrThrow(await this._request(method, path, options, await this.signIn()));
  }

  _request(method, path, { query, body, timeoutMs = RelayClient.REQUEST_MS }, token) {
    const headers = { Cookie: `${RelayClient.COOKIE}=${token}` };
    if (body) headers['Content-Type'] = 'application/json';
    return this._fetch(`${this._origin()}${path}${RelayClient._queryString(query)}`, {
      method, headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(timeoutMs),
    });
  }

  static _queryString(query) {
    const text = new URLSearchParams(query || {}).toString();
    return text ? `?${text}` : '';
  }

  static async _okOrThrow(response) {
    if (response.ok) return response;
    const text = await response.text().catch(() => '');
    throw new Error(RelayClient._failureText(response.status, text));
  }

  static _failureText(status, text) {
    if (status === 502) return RelayClient._hostFailure(text);
    return `The relay answered ${status}${text ? `: ${text.slice(0, 200)}` : ''}`;
  }

  static _hostFailure(text) {
    try {
      const failure = JSON.parse(text);
      return `The host did not answer${failure.reason ? `: ${failure.reason}` : ''}. Check that it is on and Sunshine is running.`;
    } catch (_) {
      return 'The host did not answer. Check that it is on and Sunshine is running.';
    }
  }

  static _tokenIn(response) {
    const cookies = typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : [response.headers.get('set-cookie') || ''];
    const prefix = `${RelayClient.COOKIE}=`;
    const cookie = cookies.find((value) => value.startsWith(prefix));
    if (!cookie) throw new Error('The relay signed in without a session.');
    return cookie.slice(prefix.length).split(';')[0];
  }

  static async _eachLine(response, onLine) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let pending = '';
    for (;;) {
      const { done, value } = await reader.read();
      pending += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = pending.split('\n');
      pending = done ? '' : lines.pop();
      for (const line of lines) {
        if (line.trim()) onLine(JSON.parse(line));
      }
      if (done) return;
    }
  }
}

module.exports = RelayClient;
