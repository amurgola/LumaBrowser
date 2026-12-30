const os = require('os');
const path = require('path');
const OutputCapture = require('../../core/shell/command-runner/OutputCapture');

class SshCommandRun {
  static MAX_CAPTURE_BYTES = 1024 * 1024;
  static SPILL_FOLDER = 'luma-ssh';

  constructor(client, { spillDir = path.join(os.tmpdir(), SshCommandRun.SPILL_FOLDER) } = {}) {
    this._client = client;
    this._spillDir = spillDir;
  }

  execute(command, { timeoutMs }) {
    return new Promise((resolve, reject) => {
      this._client.exec(command, (error, channel) => {
        if (error) reject(error);
        else this._collect(channel, timeoutMs, resolve);
      });
    });
  }

  _collect(channel, timeoutMs, resolve) {
    const capture = new OutputCapture({ maxBytes: SshCommandRun.MAX_CAPTURE_BYTES, spillDir: this._spillDir });
    let settled = false;
    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(SshCommandRun._result(capture.finish(), outcome));
    };
    const timer = setTimeout(() => {
      finish({ timedOut: true });
      SshCommandRun._stop(channel);
    }, timeoutMs);
    channel.on('data', (chunk) => capture.push(chunk));
    channel.stderr.on('data', (chunk) => capture.push(chunk));
    channel.on('close', (code, signal) => finish({ exitCode: code, signal }));
  }

  static _result(captured, { exitCode = null, signal = null, timedOut = false }) {
    return {
      output: captured.text,
      outputBytes: captured.totalBytes,
      truncated: captured.totalBytes > captured.capturedBytes,
      logPath: captured.spillPath,
      exitCode: Number.isInteger(exitCode) ? exitCode : null,
      signal: signal || null,
      timedOut,
    };
  }

  static _stop(channel) {
    try { channel.signal('TERM'); } catch (_) {}
    try { channel.close(); } catch (_) {}
  }
}

module.exports = SshCommandRun;
