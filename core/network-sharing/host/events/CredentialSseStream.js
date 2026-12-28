const SseChannel = require('../llm/SseChannel');
const SharingCredentialReader = require('../SharingCredentialReader');

class CredentialSseStream {
  static HEARTBEAT_MS = 25000;
  static RETRY_MS = 5000;

  constructor(service, { setIntervalFn = setInterval, clearIntervalFn = clearInterval } = {}) {
    this._service = service;
    this._setInterval = setIntervalFn;
    this._clearInterval = clearIntervalFn;
  }

  run(req, res) {
    this._setupSharedVariablesFromParameters(req, res);
    if (!this._currentAudience()) return res.status(403).json({ error: this._refusal() });
    this._open();
    this._replay();
    this._unsubscribe = this._follow();
    this._startHeartbeat();
    this._watchClose();
    return undefined;
  }

  _flag() {
    throw new Error(`${this.constructor.name} must implement _flag()`);
  }

  _refusal() {
    throw new Error(`${this.constructor.name} must implement _refusal()`);
  }

  _replay() {}

  _follow() {
    throw new Error(`${this.constructor.name} must implement _follow()`);
  }

  _sendGated(send) {
    if (this._closed) return;
    const audience = this._currentAudience();
    if (!audience) {
      this._end();
      return;
    }
    send(audience);
  }

  _setupSharedVariablesFromParameters(req, res) {
    this._req = req;
    this._res = res;
    this._presented = SharingCredentialReader.browser(req);
    this._channel = new SseChannel(res);
    this._unsubscribe = () => {};
    this._heartbeat = null;
    this._closed = false;
  }

  _currentAudience() {
    if (!this._service.isEnabled()) return null;
    const credential = this._presented ? this._service.verifyCredential(this._presented, { req: this._req, quiet: true }) : null;
    if (!credential) return null;
    const flags = this._service.getShareFlags(credential);
    return flags[this._flag()] === true ? { credential, flags } : null;
  }

  _open() {
    this._channel.open();
    this._channel.retry(CredentialSseStream.RETRY_MS);
  }

  _startHeartbeat() {
    this._heartbeat = this._setInterval(() => {
      if (!this._currentAudience()) return this._end();
      this._channel.comment('ping');
      return undefined;
    }, CredentialSseStream.HEARTBEAT_MS);
  }

  _watchClose() {
    this._res.on('close', () => this._cleanUp());
  }

  _end() {
    this._cleanUp();
    try { this._res.end(); } catch (_) {}
  }

  _cleanUp() {
    if (this._closed) return;
    this._closed = true;
    if (typeof this._unsubscribe === 'function') this._unsubscribe();
    if (this._heartbeat) this._clearInterval(this._heartbeat);
  }
}

module.exports = CredentialSseStream;
