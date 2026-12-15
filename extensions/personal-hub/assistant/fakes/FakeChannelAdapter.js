const ScriptedFake = require('./ScriptedFake');
const ReplyChannel = require('../models/ReplyChannel');

class FakeChannelAdapter extends ScriptedFake {
  constructor({ channel = ReplyChannel.SAME_THREAD, reaches = () => true, ...options } = {}) {
    super(options);
    this._channel = ReplyChannel.require(channel);
    this._reaches = reaches;
    this.sent = [];
  }

  get channel() {
    return this._channel;
  }

  canReach(target) {
    return this._call('canReach', [target], () => !!this._reaches(target));
  }

  async send(message) {
    const outcome = await this._call('send', [message], () => ({ ok: true, error: '', threadId: null }));
    if (outcome.ok) this.sent.push(message);
    return { error: '', threadId: null, ...outcome };
  }
}

module.exports = FakeChannelAdapter;
