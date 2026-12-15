const ResponseText = require('../../../../core/llm-service/ResponseText');
const JudgementKind = require('./JudgementKind');

class AssistantModel {
  static SLOT = 'personal-hub.assistant';
  static MAX_TOKENS = 2000;
  static TIMEOUT_MS = 120000;
  static MODEL = 'model';
  static RULES = 'rules';

  constructor({ llm = null, useModel = () => true } = {}) {
    this._llm = llm;
    this._useModel = useModel;
  }

  async judge(judgement, input) {
    if (!this._canAskModel()) return this._byRules(judgement, input, null);
    const asked = await this._askModel(judgement, input);
    if (asked.error) return this._byRules(judgement, input, asked.error);
    return { result: asked.result, method: AssistantModel.MODEL, error: null };
  }

  _canAskModel() {
    if (!this._llm || typeof this._llm.sendCompletion !== 'function') return false;
    try { return this._useModel() !== false; } catch (_) { return false; }
  }

  async _askModel(judgement, input) {
    let reply;
    try {
      reply = await this._llm.sendCompletion(AssistantModel.SLOT, judgement.messages(input), {
        temperature: 0.1, max_tokens: AssistantModel.MAX_TOKENS, timeout: AssistantModel.TIMEOUT_MS, label: judgement.label(input),
      });
    } catch (error) {
      return { error: (error && error.message) || String(error) };
    }
    if (!reply || reply.success === false) return { error: (reply && reply.error) || 'The model did not answer.' };
    return this._read(judgement, ResponseText.extract(reply.response), input);
  }

  _read(judgement, text, input) {
    let result = null;
    try { result = judgement.parse(text, input); } catch (_) { result = null; }
    if (!JudgementKind.isComplete(judgement.kind, result)) return { error: 'The model did not answer in the expected form.' };
    return { result };
  }

  _byRules(judgement, input, error) {
    return { result: judgement.fallback(input), method: AssistantModel.RULES, error };
  }
}

module.exports = AssistantModel;
