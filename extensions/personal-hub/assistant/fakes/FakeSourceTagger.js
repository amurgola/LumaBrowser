const ScriptedFake = require('./ScriptedFake');
const SignalSourceTag = require('../models/SignalSourceTag');
const RulingRequestKind = require('../models/RulingRequestKind');
const CardProducer = require('../models/CardProducer');
const AssistantEvents = require('../events/AssistantEvents');

class FakeSourceTagger extends ScriptedFake {
  static AUTOMATED_WORDS = /alert|exception|no-?reply|monitor|is down/i;

  constructor({ requests = null, ...options } = {}) {
    super(options);
    this._requests = requests;
    this.tags = new Map();
    this._asked = new Set();
  }

  tagFor(sourceKey) {
    return this._call('tagFor', [sourceKey], () => this.tags.get(sourceKey) || null);
  }

  tag(fields) {
    return this._call('tag', [fields], () => {
      const existing = this.tags.get(fields.sourceKey);
      const at = this._nowIso();
      const tag = SignalSourceTag.from({ id: existing ? existing.id : this._id('tag'), createdAt: existing ? existing.createdAt : at, ...fields, updatedAt: at });
      this.tags.set(tag.sourceKey, tag);
      this._emit(AssistantEvents.SOURCE_TAGGED, { tag });
      return tag;
    });
  }

  untag(sourceKey) {
    return this._call('untag', [sourceKey], () => this.tags.delete(sourceKey));
  }

  list() {
    return this._call('list', [], () => [...this.tags.values()]);
  }

  looksAutomated(item) {
    return this._call('looksAutomated', [item], () => FakeSourceTagger.AUTOMATED_WORDS.test(`${item.senderHandle || ''} ${item.senderName || ''} ${item.title || ''} ${item.content || ''}`));
  }

  offerTag(item) {
    return this._call('offerTag', [item], () => {
      const sourceKey = item.sourceId;
      if (!sourceKey || this.tags.has(sourceKey) || this._asked.has(sourceKey) || !this.looksAutomated(item) || !this._requests) return null;
      this._asked.add(sourceKey);
      return this._requests.ask({
        kind: RulingRequestKind.SOURCE_TAG, prompt: 'Is this source a machine signal?', requestedBy: CardProducer.SIGNALS,
        answers: [{ id: 'monitor', label: 'Yes, a monitor', primary: true }, { id: 'person', label: 'No, a person' }],
        links: { itemId: item.id, sourceKey }, dedupeKey: `source-tag:${sourceKey}`,
      });
    });
  }
}

module.exports = FakeSourceTagger;
