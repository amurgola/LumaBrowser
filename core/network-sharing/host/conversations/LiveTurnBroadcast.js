const SseChannel = require('../llm/SseChannel');

class LiveTurnBroadcast {
  static MAX_BUFFER_CHARS = 8 * 1024 * 1024;

  constructor({ conversationId, assistantMessageId, owner = null, onFinished = () => {} }) {
    this.conversationId = conversationId;
    this.assistantMessageId = assistantMessageId;
    this.owner = owner;
    this.finished = false;
    this._frames = [];
    this._chars = 0;
    this._overflowed = false;
    this._followers = new Set();
    this._onFinished = onFinished;
  }

  writer() {
    return { headersSent: true, setHeader() {}, flushHeaders() {}, write: (text) => this.write(text), end() {} };
  }

  write(text) {
    if (this.finished) return;
    this._remember(String(text));
    for (const res of this._followers) LiveTurnBroadcast._send(res, text);
  }

  attach(res) {
    if (this.finished || this._overflowed) return false;
    new SseChannel(res).open();
    for (const frame of this._frames) LiveTurnBroadcast._send(res, frame);
    this._followers.add(res);
    res.on('close', () => this._followers.delete(res));
    return true;
  }

  get followerCount() {
    return this._followers.size;
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    for (const res of this._followers) {
      try { res.end(); } catch (_) {}
    }
    this._followers.clear();
    this._frames = [];
    this._onFinished(this);
  }

  _remember(text) {
    if (this._overflowed) return;
    this._chars += text.length;
    if (this._chars > LiveTurnBroadcast.MAX_BUFFER_CHARS) {
      this._overflowed = true;
      this._frames = [];
      return;
    }
    this._frames.push(text);
  }

  static _send(res, text) {
    try { res.write(text); } catch (_) {}
  }
}

module.exports = LiveTurnBroadcast;
