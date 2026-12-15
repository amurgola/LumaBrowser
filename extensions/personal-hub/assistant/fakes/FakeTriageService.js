const ScriptedFake = require('./ScriptedFake');
const TriageResult = require('../models/TriageResult');
const Severity = require('../models/Severity');
const MessageKind = require('../models/MessageKind');
const SourceKind = require('../models/SourceKind');
const AssistantEvents = require('../events/AssistantEvents');

class FakeTriageService extends ScriptedFake {
  constructor({ investigators = [], ...options } = {}) {
    super(options);
    this._investigators = investigators;
    this.results = new Map();
    this._itemsById = new Map();
  }

  async triage(item, options = {}) {
    const answer = await this._call('triage', [item, options], () => this._byDefault(item));
    return this._store(item, answer);
  }

  async retriage(itemId, options = {}) {
    const item = (options && options.newItem) || this._itemsById.get(itemId);
    const answer = await this._call('retriage', [itemId, options], () => this._byDefault({ ...item, id: itemId }));
    return this._store({ ...item, id: itemId }, answer);
  }

  latest(itemId) {
    return this._call('latest', [itemId], () => this.results.get(itemId) || null);
  }

  markAsked(itemId) {
    return this._call('markAsked', [itemId], () => {
      const marked = this.results.get(itemId).with({ askedSender: true });
      this.results.set(itemId, marked);
      return marked;
    });
  }

  async _byDefault(item) {
    const machine = item.sourceKind && item.sourceKind !== SourceKind.PERSON;
    const evidence = [];
    for (const investigator of this._investigators) {
      if (investigator.appliesTo(item)) evidence.push(...(await investigator.investigate(item)).evidence);
    }
    return {
      itemId: item.id,
      severity: machine ? Severity.SUSPECTED_OUTAGE : Severity.INFORMATIONAL,
      messageKind: machine ? MessageKind.PROBLEM : MessageKind.UPDATE,
      evidence,
      triagedAt: this._nowIso(),
    };
  }

  _store(item, answer) {
    const result = TriageResult.from({ itemId: item.id, triagedAt: this._nowIso(), ...answer, id: (answer && answer.id) || this._id('tri') });
    this.results.set(result.itemId, result);
    this._itemsById.set(result.itemId, item);
    this._emit(AssistantEvents.ITEM_TRIAGED, { triage: result, item });
    return result;
  }
}

module.exports = FakeTriageService;
