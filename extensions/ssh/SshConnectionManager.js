const SshConnectOptions = require('./SshConnectOptions');
const SshSession = require('./SshSession');

class SshConnectionManager {
  static IDLE = Object.freeze({ status: 'idle', error: null, connectedAt: null, hostKeyChanged: false });

  constructor({ credentials, hostKeys, createClient, optionSeams = {}, logger = null }) {
    this._credentials = credentials;
    this._hostKeys = hostKeys;
    this._createClient = createClient || SshConnectionManager._ssh2Client;
    this._optionSeams = optionSeams;
    this._logger = logger;
    this._entries = new Map();
  }

  async connect(config) {
    this.disconnect(config.id);
    const entry = { session: null, opening: null, ...SshConnectionManager.IDLE, status: 'connecting' };
    this._entries.set(config.id, entry);
    entry.opening = this._dial(config, entry);
    await entry.opening;
    return this.statusOf(config.id);
  }

  async session(config) {
    const pending = this._entries.get(config.id);
    if (pending && pending.opening) await pending.opening;
    else if (!this._isConnected(config.id)) await this.connect(config);
    const entry = this._entries.get(config.id);
    if (!entry || entry.status !== 'connected') throw new Error(`Could not connect to "${config.name}": ${(entry && entry.error) || 'the connection was closed'}`);
    return entry.session;
  }

  disconnect(connectionId) {
    const entry = this._entries.get(connectionId);
    if (!entry) return;
    this._entries.delete(connectionId);
    if (entry.session) entry.session.close();
  }

  disconnectAll() {
    for (const connectionId of Array.from(this._entries.keys())) this.disconnect(connectionId);
  }

  statusOf(connectionId) {
    const entry = this._entries.get(connectionId);
    if (!entry) return { ...SshConnectionManager.IDLE };
    return { status: entry.status, error: entry.error, connectedAt: entry.connectedAt, hostKeyChanged: entry.hostKeyChanged };
  }

  async _dial(config, entry) {
    try {
      const options = SshConnectOptions.build(config, this._credentials.read(config.id), {
        ...this._optionSeams,
        hostVerifier: (key) => this._verifyHost(config, entry, key),
      });
      entry.session = new SshSession({ client: this._createClient(), onClosed: (session) => this._markClosed(config, entry, session) });
      await entry.session.open(options);
      SshConnectionManager._mark(entry, { status: 'connected', connectedAt: Date.now() });
      this._log('info', `Connected to "${config.name}" (${config.username}@${config.host}:${config.port})`);
    } catch (error) {
      SshConnectionManager._mark(entry, { status: 'error', error: entry.error || (error && error.message) || String(error) });
      this._log('warn', `Failed to connect to "${config.name}": ${entry.error}`);
    } finally {
      entry.opening = null;
    }
  }

  _verifyHost(config, entry, key) {
    const verdict = this._hostKeys.verify(config.host, config.port, key);
    if (verdict.trusted) return true;
    entry.hostKeyChanged = true;
    entry.error = `The host key of ${config.host}:${config.port} has changed (saved ${verdict.expected}, now ${verdict.fingerprint}). `
      + 'If the server was reinstalled, forget its saved host key and connect again; otherwise something may be impersonating it.';
    return false;
  }

  _markClosed(config, entry, session) {
    if (this._entries.get(config.id) !== entry) return;
    SshConnectionManager._mark(entry, session.error ? { status: 'error', error: `Connection lost: ${session.error}` } : { status: 'idle' });
    entry.session = null;
    this._log('info', `Connection to "${config.name}" closed`);
  }

  _isConnected(connectionId) {
    const entry = this._entries.get(connectionId);
    return !!entry && entry.status === 'connected';
  }

  _log(level, message) {
    if (this._logger && typeof this._logger[level] === 'function') this._logger[level](message);
  }

  static _mark(entry, { status, error = null, connectedAt = null }) {
    entry.status = status;
    entry.error = error;
    entry.connectedAt = connectedAt;
  }

  static _ssh2Client() {
    const { Client } = require('ssh2');
    return new Client();
  }
}

module.exports = SshConnectionManager;
