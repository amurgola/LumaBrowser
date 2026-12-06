const SiteSetupRun = require('./SiteSetupRun');

class DirectSetupRun extends SiteSetupRun {
  constructor(options) {
    super(options);
    this._abort = new AbortController();
  }

  async start() {
    this._running();
    try {
      const result = await this.offer.run(this.tab, { progress: (text) => this._running(text), signal: this._abort.signal });
      this._finish(result && result.message);
    } catch (err) {
      this._fail(SiteSetupRun.errorText(err));
    }
  }

  stop() {
    this._abort.abort();
    this._fail('Stopped.');
  }
}

module.exports = DirectSetupRun;
