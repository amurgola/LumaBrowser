class ChannelAdapter {
  get channel() {
    throw new Error(`${this.constructor.name} must define channel`);
  }

  canReach(_target) {
    throw new Error(`${this.constructor.name} must implement canReach(target)`);
  }

  async send(_message) {
    throw new Error(`${this.constructor.name} must implement send(message)`);
  }
}

module.exports = ChannelAdapter;
