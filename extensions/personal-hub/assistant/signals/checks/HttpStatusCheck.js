const Check = require('../Check');

class HttpStatusCheck extends Check {
  static TYPE = 'http-status';
  static LABEL = 'A web address answers';
  static FIELDS = [
    { key: 'url', label: 'Web address', placeholder: 'https://status.example.test/health', required: true },
    { key: 'expectStatus', label: 'Expected statuses', placeholder: 'Any 2xx or 3xx, or for example 200, 204' },
  ];
  static MISSING_URL = 'No url is set for this check';
  static WEB_ADDRESS = /^https?:\/\/\S+$/i;

  constructor(config = {}, tools = {}) {
    super(config, tools);
    if (this.config.url && !HttpStatusCheck.WEB_ADDRESS.test(String(this.config.url))) throw new Error('The web address must start with http:// or https://');
    this._statuses = HttpStatusCheck._statusesOf(this.config.expectStatus);
  }

  async run({ now }) {
    if (!this.config.url) return this.errored(now, HttpStatusCheck.MISSING_URL);
    if (typeof this.tools.fetch !== 'function') return this.errored(now, 'The Hub gave this check no way to fetch');
    const answer = await this._ask();
    if (answer.error) return this._unreachable(now, answer.error);
    return this._expected(answer.status) ? this.healthy(now) : this._badStatus(now, answer.status);
  }

  async _ask() {
    try {
      const response = await this.tools.fetch(this.config.url, { method: this.config.method || 'GET', redirect: 'manual' });
      return { status: response.status };
    } catch (error) {
      return { error: (error && error.message) || String(error) };
    }
  }

  _expected(status) {
    return this._statuses ? this._statuses.includes(status) : status >= 200 && status < 400;
  }

  static _statusesOf(expectStatus) {
    const listed = Array.isArray(expectStatus) ? expectStatus : String(expectStatus == null ? '' : expectStatus).split(/[\s,]+/).filter(Boolean);
    if (!listed.length) return null;
    const statuses = listed.map(Number);
    if (statuses.some((status) => !Number.isInteger(status) || status < 100 || status > 599)) throw new Error('Expected statuses must be numbers such as 200, 204');
    return statuses;
  }

  _unreachable(now, error) {
    return this.failing(now, { title: `${this.name} does not answer`, evidence: [{ text: `No answer from ${this.config.url}: ${error}`, url: this.config.url }] });
  }

  _badStatus(now, status) {
    return this.failing(now, { title: `${this.name} answers with an error`, evidence: [{ text: `${this.config.url} answered HTTP ${status}`, url: this.config.url }] });
  }
}

module.exports = HttpStatusCheck;
