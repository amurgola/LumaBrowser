class SshService {
  static NOT_FOUND = 'ssh_not_found';
  static DEFAULT_RUN_SECONDS = 60;
  static MAX_RUN_SECONDS = 600;

  constructor({ store, credentials, hostKeys, manager }) {
    this._store = store;
    this._credentials = credentials;
    this._hostKeys = hostKeys;
    this._manager = manager;
  }

  rows() {
    return this._store.list().map((config) => this._row(config));
  }

  get(reference) {
    return this._row(this._require(reference));
  }

  create(input = {}) {
    const config = this._store.create(input);
    this._credentials.save(config, input);
    return this._row(config);
  }

  update(reference, patch = {}) {
    const config = this._store.update(this._require(reference).id, patch);
    this._credentials.save(config, patch);
    this._manager.disconnect(config.id);
    return this._row(config);
  }

  remove(reference) {
    const config = this._require(reference);
    this._manager.disconnect(config.id);
    this._credentials.remove(config.id);
    return this._store.delete(config.id);
  }

  async connect(reference) {
    const config = this._require(reference);
    await this._manager.connect(config);
    return this._row(config);
  }

  disconnect(reference) {
    const config = this._require(reference);
    this._manager.disconnect(config.id);
    return this._row(config);
  }

  async run(reference, command, { timeoutSeconds } = {}) {
    const config = this._require(reference);
    const commandLine = String(command == null ? '' : command).trim();
    if (!commandLine) throw new Error('A command is required');
    const session = await this._manager.session(config);
    const result = await session.run(commandLine, { timeoutMs: SshService._runSeconds(timeoutSeconds) * 1000 });
    return { connection: config.name, command: commandLine, ...result };
  }

  forgetHostKey(reference) {
    const config = this._require(reference);
    this._manager.disconnect(config.id);
    this._hostKeys.forget(config.host, config.port);
    return this._row(config);
  }

  _require(reference) {
    const config = this._store.find(reference);
    if (config) return config;
    const error = new Error(`No SSH connection named "${reference == null ? '' : reference}"`);
    error.code = SshService.NOT_FOUND;
    throw error;
  }

  _row(config) {
    const stored = this._credentials.stored(config.id);
    return {
      id: config.id,
      name: config.name,
      host: config.host,
      port: config.port,
      username: config.username,
      authMethod: config.authMethod,
      privateKeyPath: config.privateKeyPath || '',
      hasPassword: stored.password,
      hasPassphrase: stored.passphrase,
      hostKey: this._hostKeys.fingerprintOf(config.host, config.port),
      ...this._manager.statusOf(config.id),
    };
  }

  static _runSeconds(value) {
    const seconds = Number(value);
    if (!Number.isFinite(seconds) || seconds <= 0) return SshService.DEFAULT_RUN_SECONDS;
    return Math.min(SshService.MAX_RUN_SECONDS, seconds);
  }
}

module.exports = SshService;
