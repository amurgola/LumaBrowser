const RecordId = require('../../../../core/database/RecordId');
const SignalSourceTag = require('../models/SignalSourceTag');
const SourceKey = require('../models/SourceKey');
const SourceKind = require('../models/SourceKind');
const RulingRequestKind = require('../models/RulingRequestKind');
const RequestState = require('../models/RequestState');
const CardProducer = require('../models/CardProducer');
const CardInputKind = require('../models/CardInputKind');
const Delivery = require('../models/Delivery');
const AssistantEvents = require('../events/AssistantEvents');
const SignalNature = require('../models/SignalNature');
const AutomatedSourceSignals = require('./AutomatedSourceSignals');
const AlertWording = require('./AlertWording');

class SourceTagger {
  static WORKSTREAM = 'I';
  static CONTRACT = ['tagFor', 'tag', 'untag', 'list', 'looksAutomated', 'offerTag'];
  static ID_PREFIX = 'stag';
  static DEDUPE_PREFIX = 'source-tag:';
  static NOT_A_MACHINE = 'person';
  static EARLIER_ITEMS = 20;
  static MAX_SYSTEM = 120;
  static MAX_LABEL = 120;
  static ANSWERS = [
    { id: 'state', label: 'Alerts when something is down', tag: { sourceKind: SourceKind.MONITOR, signalNature: SignalNature.STATE } },
    { id: 'events', label: 'A feed of errors or log lines', tag: { sourceKind: SourceKind.MONITOR, signalNature: SignalNature.EVENTS } },
    { id: 'platform', label: 'Notices from a platform or provider', tag: { sourceKind: SourceKind.PLATFORM, signalNature: SignalNature.STATE } },
    { id: SourceTagger.NOT_A_MACHINE, label: 'No, a person', tag: null },
  ];
  static FEED_WORDS = new Set(['alert', 'alerts', 'alerting', 'exception', 'exceptions', 'error', 'errors', 'log', 'logs', 'monitor', 'monitoring', 'notifications', 'notification', 'noreply', 'no', 'reply', 'feed', 'status']);

  constructor({ tags, requests, bus, now = () => new Date(), items = null }) {
    this._tags = tags;
    this._requests = requests;
    this._bus = bus;
    this._now = now;
    this._items = items;
  }

  tagFor(sourceKey) {
    if (!sourceKey) return null;
    return this._tags.byKey(String(sourceKey).trim().toLowerCase());
  }

  tag({ sourceKey, sourceKind, signalNature = null, contextId = null, system = '', label = '' } = {}) {
    const key = SourceTagger._requireKey(sourceKey);
    const existing = this._tags.byKey(key);
    const at = this._now().toISOString();
    const tag = SignalSourceTag.from({
      id: existing ? existing.id : RecordId.create(SourceTagger.ID_PREFIX),
      sourceKey: key,
      sourceKind,
      signalNature,
      contextId: contextId || null,
      system: String(system || '').trim().slice(0, SourceTagger.MAX_SYSTEM),
      label: String(label || '').trim().slice(0, SourceTagger.MAX_LABEL),
      createdAt: existing ? existing.createdAt : at,
      updatedAt: at,
    });
    const saved = this._tags.save(tag);
    this._bus.emit(AssistantEvents.SOURCE_TAGGED, { tag: saved });
    return saved;
  }

  untag(sourceKey) {
    const existing = this.tagFor(sourceKey);
    return existing ? this._tags.delete(existing.id) : false;
  }

  list() {
    return this._tags.listAll();
  }

  looksAutomated(item) {
    return this.reasonsFor(item).length > 0;
  }

  reasonsFor(item) {
    return AutomatedSourceSignals.reasonsFor(item, this._earlierFrom(item));
  }

  offerTag(item) {
    const sourceKey = item && item.sourceId;
    if (!SourceKey.parse(sourceKey) || this.tagFor(sourceKey) || this._askedBefore(sourceKey)) return null;
    const reasons = this.reasonsFor(item);
    if (!reasons.length) return null;
    return this._requests.ask(this._offer(item, sourceKey, reasons));
  }

  handleRuling(request) {
    if (!request || request.kind !== RulingRequestKind.SOURCE_TAG || request.requestedBy !== CardProducer.SIGNALS) return null;
    const answer = SourceTagger.ANSWERS.find((candidate) => candidate.id === request.answerId);
    if (request.state !== RequestState.ANSWERED || !answer || !answer.tag) return null;
    const links = request.links || {};
    return this.tag({
      sourceKey: links.sourceKey,
      ...answer.tag,
      contextId: links.contextId || null,
      system: request.answerValue || links.system || '',
      label: SourceTagger.labelOf(links.sourceKey),
    });
  }

  static labelOf(sourceKey) {
    const parsed = SourceKey.parse(sourceKey);
    return parsed ? `${parsed.name} on ${parsed.app}` : String(sourceKey || '');
  }

  static systemGuess(sourceKey) {
    const parsed = SourceKey.parse(sourceKey);
    if (!parsed) return '';
    const name = parsed.name.split('@')[0].replace(/^#/, '');
    return name.split(/[\s\-_.]+/).filter((word) => word && !SourceTagger.FEED_WORDS.has(word)).join('-');
  }

  _offer(item, sourceKey, reasons) {
    return {
      kind: RulingRequestKind.SOURCE_TAG,
      prompt: `Messages from ${SourceTagger.labelOf(sourceKey)} look automated: ${reasons.join('; ')}. Treat them as a machine signal?`,
      answers: SourceTagger._answersFor(item),
      input: { kind: CardInputKind.TEXT, label: 'System it speaks for', placeholder: 'billing, checkout, login', suggested: SourceTagger.systemGuess(sourceKey) || null },
      delivery: Delivery.BOUNDARY,
      links: { itemId: item.id, sourceKey, contextId: item.contextId || null },
      dedupeKey: SourceTagger.DEDUPE_PREFIX + sourceKey,
      requestedBy: CardProducer.SIGNALS,
      requestedAt: this._now().toISOString(),
    };
  }

  static _answersFor(item) {
    const states = AlertWording.claimOf(`${item.title || ''}\n${item.content || ''}`) !== null;
    const preselected = states ? 'state' : 'events';
    return SourceTagger.ANSWERS.map(({ id, label }) => ({ id, label, primary: id === preselected }));
  }

  _askedBefore(sourceKey) {
    const dedupeKey = SourceTagger.DEDUPE_PREFIX + sourceKey;
    if (this._requests.settled(dedupeKey)) return true;
    return this._requests.listOpen().some((request) => request.dedupeKey === dedupeKey);
  }

  _earlierFrom(item) {
    if (!this._items || !item || !item.sourceId) return [];
    return this._items.fromSource(item.sourceId, SourceTagger.EARLIER_ITEMS);
  }

  static _requireKey(sourceKey) {
    const key = String(sourceKey || '').trim().toLowerCase();
    const parsed = SourceKey.parse(key);
    if (!parsed || !parsed.app || !parsed.name) throw new Error(`"${sourceKey}" is not a source key (app|channel|name or app|sender|name)`);
    return key;
  }
}

module.exports = SourceTagger;
