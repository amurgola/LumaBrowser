const fs = require('fs');
const os = require('os');
const path = require('path');

class SshConnectOptions {
  static READY_TIMEOUT_MS = 20000;
  static KEEPALIVE_INTERVAL_MS = 30000;
  static KEEPALIVE_COUNT_MAX = 3;
  static WINDOWS_AGENT_PIPE = '\\\\.\\pipe\\openssh-ssh-agent';

  static build(config, secrets = {}, seams = {}) {
    return {
      host: config.host,
      port: config.port,
      username: config.username,
      readyTimeout: SshConnectOptions.READY_TIMEOUT_MS,
      keepaliveInterval: SshConnectOptions.KEEPALIVE_INTERVAL_MS,
      keepaliveCountMax: SshConnectOptions.KEEPALIVE_COUNT_MAX,
      hostVerifier: seams.hostVerifier,
      ...SshConnectOptions._signIn(config, secrets, seams),
    };
  }

  static _signIn(config, secrets, seams) {
    if (config.authMethod === 'password') return SshConnectOptions._password(secrets);
    if (config.authMethod === 'agent') return SshConnectOptions._agent(seams.env || process.env, seams.platform || process.platform);
    return SshConnectOptions._key(config, secrets, seams);
  }

  static _password(secrets) {
    if (!secrets.password) throw new Error('No password is saved for this connection');
    return { password: secrets.password, tryKeyboard: true };
  }

  static _key(config, secrets, seams) {
    const keyPath = SshConnectOptions._expandHome(config.privateKeyPath, seams.homeDir || os.homedir());
    const readFile = seams.readFile || fs.readFileSync;
    try {
      return { privateKey: readFile(keyPath), ...(secrets.passphrase ? { passphrase: secrets.passphrase } : {}) };
    } catch (error) {
      throw new Error(`The private key file could not be read: ${keyPath} (${error.code || error.message})`);
    }
  }

  static _agent(env, platform) {
    const socket = env.SSH_AUTH_SOCK || (platform === 'win32' ? SshConnectOptions.WINDOWS_AGENT_PIPE : '');
    if (!socket) throw new Error('No ssh-agent was found: SSH_AUTH_SOCK is not set for LumaBrowser');
    return { agent: socket };
  }

  static _expandHome(filePath, homeDir) {
    if (filePath === '~') return homeDir;
    return /^~[\\/]/.test(filePath) ? path.join(homeDir, filePath.slice(2)) : filePath;
  }
}

module.exports = SshConnectOptions;
