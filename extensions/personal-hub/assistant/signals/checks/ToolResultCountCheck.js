const Check = require('../Check');

class ToolResultCountCheck extends Check {
  static TYPE = 'tool-result-count';
  static SAMPLES = 3;
  static SAMPLE_LENGTH = 300;
  static LABEL = 'A tool finds nothing to report';
  static FIELDS = [
    { key: 'tool', label: 'Tool name', placeholder: 'for example list_recent_exceptions', required: true },
    { key: 'arguments', label: 'Arguments (JSON)', placeholder: '{"since": "1h"}' },
    { key: 'countField', label: 'Where the count is', placeholder: 'The whole answer, or for example data.items' },
    { key: 'maxCount', label: 'Most results that are fine', placeholder: '0' },
  ];
  static BAD_ARGUMENTS = 'Arguments must be a JSON object, for example {"since": "1h"}';

  constructor(config = {}, tools = {}) {
    super(config, tools);
    this._arguments = ToolResultCountCheck._argumentsOf(this.config.arguments);
  }

  async run({ now }) {
    if (!this.config.tool) return this.errored(now, 'No tool is set for this check');
    if (typeof this.tools.callTool !== 'function') return this.errored(now, 'The Hub gave this check no way to call a tool');
    const answer = ToolResultCountCheck._unwrap(await this.tools.callTool(this.config.tool, this._arguments));
    if (answer.error) return this.errored(now, answer.error);
    const found = this._counted(answer.value);
    if (found === null) return this.errored(now, `Could not count the answer of ${this.config.tool}`);
    return found.count > this._maxCount() ? this._tooMany(now, found) : this.healthy(now);
  }

  _maxCount() {
    const max = Number(this.config.maxCount);
    return Number.isFinite(max) && max >= 0 ? max : 0;
  }

  _counted(value) {
    const target = String(this.config.countField || '').split('.').filter(Boolean).reduce((inner, key) => (inner == null ? inner : inner[key]), value);
    if (Array.isArray(target)) return { count: target.length, samples: target.slice(0, ToolResultCountCheck.SAMPLES) };
    if (typeof target === 'number' && Number.isFinite(target)) return { count: target, samples: [] };
    return null;
  }

  _tooMany(now, { count, samples }) {
    const evidence = [{ text: `${count} results from ${this.config.tool} (more than ${this._maxCount()} is a failure)` }];
    for (const sample of samples) evidence.push({ text: ToolResultCountCheck._sampleText(sample) });
    return this.failing(now, { title: `${this.name} found results`, evidence });
  }

  static _unwrap(answer) {
    if (!answer || typeof answer !== 'object' || !Array.isArray(answer.content)) return { value: answer };
    const text = answer.content.filter((part) => part && part.type === 'text').map((part) => part.text).join('\n');
    if (answer.isError) return { error: text || 'The tool answered with an error' };
    try {
      return { value: JSON.parse(text) };
    } catch (_) {
      return { value: text };
    }
  }

  static _argumentsOf(value) {
    if (value == null || value === '') return {};
    if (typeof value === 'object' && !Array.isArray(value)) return value;
    let parsed = null;
    try {
      parsed = JSON.parse(String(value));
    } catch (_) {
      throw new Error(ToolResultCountCheck.BAD_ARGUMENTS);
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(ToolResultCountCheck.BAD_ARGUMENTS);
    return parsed;
  }

  static _sampleText(sample) {
    const text = typeof sample === 'string' ? sample : JSON.stringify(sample);
    return String(text).slice(0, ToolResultCountCheck.SAMPLE_LENGTH);
  }
}

module.exports = ToolResultCountCheck;
