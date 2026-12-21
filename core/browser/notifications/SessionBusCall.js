const { execFile } = require('child_process');

class SessionBusCall {
  static DEST = 'org.freedesktop.DBus';
  static PATH = '/org/freedesktop/DBus';
  static DEFAULT_TIMEOUT_MS = 5000;

  static CLIENTS = [
    {
      file: 'gdbus',
      args: (method, name, number, seconds) => ['call', '--session', '--timeout', String(seconds), '--dest', SessionBusCall.DEST,
        '--object-path', SessionBusCall.PATH, '--method', `${SessionBusCall.DEST}.${method}`, name,
        ...(number === undefined ? [] : [String(number)])],
    },
    {
      file: 'busctl',
      args: (method, name, number, seconds) => ['--user', `--timeout=${seconds}`, 'call', SessionBusCall.DEST, SessionBusCall.PATH,
        SessionBusCall.DEST, method, number === undefined ? 's' : 'su', name, ...(number === undefined ? [] : [String(number)])],
    },
    {
      file: 'dbus-send',
      args: (method, name, number, seconds) => ['--session', '--print-reply', `--reply-timeout=${seconds * 1000}`,
        `--dest=${SessionBusCall.DEST}`, SessionBusCall.PATH, `${SessionBusCall.DEST}.${method}`, `string:${name}`,
        ...(number === undefined ? [] : [`uint32:${number}`])],
    },
  ];

  constructor({ run = SessionBusCall._run } = {}) {
    this._run = run;
    this._client = null;
  }

  async call(method, name, number, { timeoutMs = SessionBusCall.DEFAULT_TIMEOUT_MS } = {}) {
    const seconds = Math.max(1, Math.ceil(timeoutMs / 1000));
    for (const client of this._clientsToTry()) {
      try {
        const stdout = await this._run(client.file, client.args(method, name, number, seconds), timeoutMs + 1000);
        this._client = client;
        return String(stdout || '');
      } catch (err) {
        if (!SessionBusCall._missing(err)) throw err;
      }
    }
    throw new Error('no D-Bus command line client (gdbus, busctl, dbus-send) is installed');
  }

  _clientsToTry() {
    return this._client ? [this._client] : SessionBusCall.CLIENTS;
  }

  static _missing(err) {
    return !!err && err.code === 'ENOENT';
  }

  static _run(file, args, timeoutMs) {
    return new Promise((resolve, reject) => {
      execFile(file, args, { timeout: timeoutMs, windowsHide: true }, (err, stdout) => (err ? reject(err) : resolve(stdout)));
    });
  }
}

module.exports = SessionBusCall;
