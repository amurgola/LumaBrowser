const ResponseText = require('../../llm-service/ResponseText');
const ReplyJson = require('../../text-editor/ReplyJson');
const ModelCardSampler = require('./ModelCardSampler');

class ModelCardReader {
  static SLOT_ID = 'llm-server.model-card-reader';

  static SLOT_LABEL = 'Model card reader (reads a downloaded model\'s card for its recommended settings)';

  static TIMEOUT_MS = 120000;

  static SYSTEM = [
    'You read part of a language model\'s card and report the sampler settings its author recommends for running it.',
    'Answer with ONE JSON object and nothing else. Keys: temperature, top_p, top_k, min_p, repetition_penalty, presence_penalty.',
    'Each value is a number written in the card, or null.',
    'Rules: use null for anything the card does not recommend; never invent, average or adjust a value.',
    'When the card gives one set of values for thinking (reasoning) mode and another for non-thinking mode, answer the thinking mode set, unless the card says thinking is off by default.',
    'For any other alternatives (creative and precise, say), answer the set the card calls default or recommended, else null.',
    'When a range is given, answer the value the card recommends inside it, or the lower end when it recommends none.',
    'Ignore values used only for benchmarks, evaluation, training or fine-tuning, and settings for other models.',
  ].join('\n');

  constructor({ llm, slotId = ModelCardReader.SLOT_ID, timeoutMs = ModelCardReader.TIMEOUT_MS } = {}) {
    this._llm = llm || null;
    this._slotId = slotId;
    this._timeoutMs = timeoutMs;
    this._registerSlot();
  }

  _registerSlot() {
    if (!this._llm || typeof this._llm.registerSlot !== 'function') return;
    try {
      this._llm.registerSlot(this._slotId, { extensionId: 'core', label: ModelCardReader.SLOT_LABEL, required: false });
    } catch (_) {}
  }

  get available() {
    return !!(this._llm && typeof this._llm.sendCompletion === 'function');
  }

  async read({ repoId, card } = {}) {
    const unsettled = ModelCardSampler.unsettled(card);
    if (!this.available || !unsettled.length) return {};
    const passages = ModelCardSampler.passages(card);
    const reply = await this._ask(repoId, passages);
    return ModelCardReader.settings(reply, passages, unsettled);
  }

  async _ask(repoId, passages) {
    const messages = [
      { role: 'system', content: ModelCardReader.SYSTEM },
      { role: 'user', content: ModelCardReader.userPrompt(repoId, passages) },
    ];
    try {
      const result = await this._llm.sendCompletion(this._slotId, messages, { temperature: 0, timeout: this._timeoutMs, label: 'Model card settings' });
      return result && result.success ? ResponseText.extract(result.response) || '' : '';
    } catch (_) {
      return '';
    }
  }

  static userPrompt(repoId, passages) {
    return `Model: ${repoId || 'unknown'}\n\nWhat its card says about sampling:\n${passages}\n\nAnswer the JSON object now.`;
  }

  static settings(reply, passages, fields) {
    const parsed = ReplyJson.parse(reply);
    const read = parsed ? ModelCardSampler.fromGenerationConfig(parsed) : {};
    const written = ModelCardReader._numbersIn(passages);
    return Object.fromEntries(Object.entries(read).filter(([field, value]) => fields.includes(field) && written.has(Math.abs(value))));
  }

  static _numbersIn(text) {
    return new Set(Array.from(String(text || '').matchAll(/\d+(?:\.\d+)?/g), (m) => Number(m[0])));
  }
}

module.exports = ModelCardReader;
