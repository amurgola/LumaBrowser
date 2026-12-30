class SshConnectionConfig {
  static AUTH_METHODS = new Set(['key', 'password', 'agent']);
  static DEFAULT_AUTH_METHOD = 'key';
  static DEFAULT_PORT = 22;
  static MAX_PORT = 65535;

  static normalize(input = {}) {
    const authMethod = SshConnectionConfig.AUTH_METHODS.has(input.authMethod) ? input.authMethod : SshConnectionConfig.DEFAULT_AUTH_METHOD;
    return {
      name: SshConnectionConfig._text(input.name),
      host: SshConnectionConfig._text(input.host),
      port: SshConnectionConfig._port(input.port),
      username: SshConnectionConfig._text(input.username),
      authMethod,
      privateKeyPath: authMethod === 'key' ? SshConnectionConfig._text(input.privateKeyPath) : '',
    };
  }

  static validate(config) {
    if (!config.name) throw new Error('A connection name is required');
    if (!config.host) throw new Error('A host is required');
    if (/\s/.test(config.host)) throw new Error('The host must not contain spaces');
    if (!config.username) throw new Error('A username is required');
    if (!Number.isInteger(config.port) || config.port < 1 || config.port > SshConnectionConfig.MAX_PORT) {
      throw new Error(`The port must be a number from 1 to ${SshConnectionConfig.MAX_PORT}`);
    }
    if (config.authMethod === 'key' && !config.privateKeyPath) throw new Error('A private key file is required for key sign-in');
  }

  static _port(value) {
    if (value === undefined || value === null || value === '') return SshConnectionConfig.DEFAULT_PORT;
    return Number(value);
  }

  static _text(value) {
    return String(value == null ? '' : value).trim();
  }
}

module.exports = SshConnectionConfig;
