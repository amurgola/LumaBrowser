const SshCommandRun = require('./SshCommandRun');

class SshSession {
  static CLOSED_EARLY = 'The connection closed before sign-in finished';

  constructor({ client, onClosed = () => {} }) {
    this._client = client;
    this._onClosed = onClosed;
    this._ready = false;
    this.error = null;
  }

  open(options) {
    return new Promise((resolve, reject) => {
      this._client.on('error', (error) => this._handleError(error, reject));
      this._client.on('ready', () => { this._ready = true; resolve(); });
      this._client.on('close', () => this._handleClose(reject));
      if (options.tryKeyboard) this._answerPromptsWith(options.password);
      try { this._client.connect(options); } catch (error) { reject(error); }
    });
  }

  run(command, limits) {
    return new SshCommandRun(this._client).execute(command, limits);
  }

  close() {
    try { this._client.end(); } catch (_) {}
  }

  _handleError(error, reject) {
    this.error = SshSession._reason(error);
    if (this._ready) return;
    reject(new Error(this.error));
    this.close();
  }

  _handleClose(reject) {
    if (this._ready) this._onClosed(this);
    else reject(new Error(this.error || SshSession.CLOSED_EARLY));
  }

  _answerPromptsWith(password) {
    this._client.on('keyboard-interactive', (_name, _instructions, _language, prompts, finish) => {
      finish((prompts || []).map(() => password));
    });
  }

  static _reason(error) {
    return (error && (error.description || error.message)) || String(error);
  }
}

module.exports = SshSession;
