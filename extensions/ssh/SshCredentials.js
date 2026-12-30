class SshCredentials {
  static SLOT_OF_METHOD = Object.freeze({ password: 'password', key: 'passphrase' });
  static SLOTS = Object.freeze(['password', 'passphrase']);

  constructor(secrets) {
    this._secrets = secrets;
  }

  save(config, values = {}) {
    const used = SshCredentials.SLOT_OF_METHOD[config.authMethod] || null;
    for (const slot of SshCredentials.SLOTS) {
      const secretId = SshCredentials._secretId(config.id, slot);
      if (slot !== used) this._secrets.delete(secretId);
      else if (values[slot] !== undefined && values[slot] !== null) this._secrets.set(secretId, values[slot]);
    }
  }

  read(connectionId) {
    return Object.fromEntries(SshCredentials.SLOTS.map((slot) => [slot, this._secrets.get(SshCredentials._secretId(connectionId, slot))]));
  }

  stored(connectionId) {
    return Object.fromEntries(SshCredentials.SLOTS.map((slot) => [slot, this._secrets.has(SshCredentials._secretId(connectionId, slot))]));
  }

  remove(connectionId) {
    for (const slot of SshCredentials.SLOTS) this._secrets.delete(SshCredentials._secretId(connectionId, slot));
  }

  static _secretId(connectionId, slot) {
    return `ssh.${connectionId}.${slot}`;
  }
}

module.exports = SshCredentials;
