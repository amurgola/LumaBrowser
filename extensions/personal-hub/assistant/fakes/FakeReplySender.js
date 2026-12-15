const ScriptedFake = require('./ScriptedFake');
const ReplyChannel = require('../models/ReplyChannel');

class FakeReplySender extends ScriptedFake {
  constructor({ channels = ReplyChannel.ALL, ...options } = {}) {
    super(options);
    this._channels = channels;
    this.sent = [];
  }

  channels() {
    return this._call('channels', [], () => [...this._channels]);
  }

  canReach(target) {
    return this._call('canReach', [target], () => this._channels.includes(target.channel));
  }

  async send(message) {
    const outcome = await this._call('send', [message], () => ({ ok: true, error: '', threadId: message.item ? message.item.threadId || null : null }));
    if (outcome.ok) this.sent.push(message);
    return { error: '', threadId: null, ...outcome };
  }
}

module.exports = FakeReplySender;
