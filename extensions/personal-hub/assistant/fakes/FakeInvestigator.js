const ScriptedFake = require('./ScriptedFake');
const Evidence = require('../models/Evidence');

class FakeInvestigator extends ScriptedFake {
  constructor({ id = 'fake-investigator', applies = () => true, ...options } = {}) {
    super(options);
    this._identity = id;
    this._applies = applies;
  }

  get id() {
    return this._identity;
  }

  appliesTo(item) {
    return this._call('appliesTo', [item], () => !!this._applies(item));
  }

  async investigate(item) {
    const found = await this._call('investigate', [item], () => ({ evidence: [], confirmed: null, severityHint: null, note: '' }));
    return { confirmed: null, severityHint: null, note: '', ...found, evidence: Evidence.fromList(found.evidence) };
  }
}

module.exports = FakeInvestigator;
