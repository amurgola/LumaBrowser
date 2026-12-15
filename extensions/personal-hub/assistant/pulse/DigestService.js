const RecordId = require('../../../../core/database/RecordId');
const ModelText = require('../../ModelText');
const AssistantEvents = require('../events/AssistantEvents');
const DecisionOutcome = require('../models/DecisionOutcome');
const Digest = require('../models/Digest');
const DigestState = require('../models/DigestState');
const FocusState = require('../models/FocusState');
const PushKind = require('../models/PushKind');
const Severity = require('../models/Severity');
const PulseClock = require('./PulseClock');

class DigestService {
  static WORKSTREAM = 'F';
  static CONTRACT = ['build', 'deliver', 'current', 'list'];
  static LINE_MAX = 160;
  static TITLE_MAX = 80;
  static PUSH_LINES = 6;
  static MORE_IN_HUB = 'More in the Hub.';
  static RECENT_TO_SKIP = 5;
  static DECISIONS_MAX = 1000;

  constructor({ digests, decisions, items, debrief, focus, push, settings, contacts = null, contexts = null, bus, now = () => new Date() }) {
    this._digests = digests;
    this._decisions = decisions;
    this._items = items;
    this._debrief = debrief;
    this._focus = focus;
    this._push = push;
    this._settings = settings;
    this._contacts = contacts;
    this._contexts = contexts;
    this._bus = bus;
    this._now = now;
  }

  async build(slotAt) {
    const slot = new Date(slotAt).toISOString();
    const stored = this._digests.bySlot(slot);
    if (stored) return stored;
    const candidates = [...this._digestDecisions(), ...this._releasedFromDebrief()];
    const contexts = this._contextList();
    const entries = this._ranked(this._unique(candidates), contexts).map((candidate, rank) => this._entryOf(candidate, rank, contexts));
    return this._digests.insert(Digest.from({
      id: RecordId.create('digest'), slotAt: slot, builtAt: this._now().toISOString(), entries,
      state: entries.length ? DigestState.PENDING : DigestState.EMPTY,
    }));
  }

  async deliver(digestId) {
    const digest = this._digests.get(digestId);
    if (!digest) throw new Error(`No digest ${digestId}`);
    if (digest.state !== DigestState.PENDING) return digest;
    const deliveredInHubAt = this._now().toISOString();
    const pushed = await this._push.push(this._pushMessage(digest));
    const delivered = this._digests.markDelivered(digest.id, { deliveredInHubAt, deliveredTo: this._deliveredTo(pushed) });
    this._bus.emit(AssistantEvents.DIGEST_DELIVERED, { digest: delivered });
    return delivered;
  }

  current() {
    return this._digests.recentDelivered(1)[0] || null;
  }

  list({ limit = 20 } = {}) {
    return this._digests.recentDelivered(limit);
  }

  _digestDecisions() {
    const recent = this._digests.recentDelivered(DigestService.RECENT_TO_SKIP);
    const previous = recent[0];
    const since = previous ? [previous.slotAt, previous.builtAt].filter(Boolean).sort()[0] : '';
    const carried = new Set(recent.flatMap((digest) => digest.entries.map((entry) => entry.decisionId)).filter(Boolean));
    return this._decisions.decidedSince(since, DigestService.DECISIONS_MAX)
      .filter((decision) => decision.outcome === DecisionOutcome.DIGEST && !carried.has(decision.id))
      .filter((decision) => {
        const latest = this._decisions.latestFor(decision.itemId);
        return (!latest || latest.id === decision.id) && !this._decisions.isSuperseded(decision.id);
      })
      .reverse()
      .map((decision) => ({ decision, item: this._items.get(decision.itemId) }));
  }

  _releasedFromDebrief() {
    if (this._focus && this._focus.focusState() !== FocusState.IDLE) return [];
    return this._debrief.releaseToDigest().map((held) => ({
      debriefItem: held,
      decision: held.decisionId ? this._decisions.get(held.decisionId) : null,
      item: held.itemId ? this._items.get(held.itemId) : null,
    }));
  }

  _unique(candidates) {
    const seen = new Set();
    return candidates.filter((candidate) => {
      const key = (candidate.item && candidate.item.id) || (candidate.debriefItem && candidate.debriefItem.id) || (candidate.decision && candidate.decision.id);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  _ranked(candidates, contexts) {
    const contextOrder = new Map(contexts.map((context, index) => [context.id, index]));
    const keyed = candidates.map((candidate) => ({ candidate, key: this._rankKey(candidate, contextOrder) }));
    keyed.sort((a, b) => {
      for (let index = 0; index < a.key.length; index += 1) {
        if (a.key[index] < b.key[index]) return -1;
        if (a.key[index] > b.key[index]) return 1;
      }
      return 0;
    });
    return keyed.map((entry) => entry.candidate);
  }

  _rankKey({ item, decision }, contextOrder) {
    const severity = decision && decision.severity;
    const problem = severity && Severity.isAtLeast(severity, Severity.DEGRADED) ? 0 : 1;
    const priority = item && item.contactId && this._isPriority(item.contactId) ? 0 : 1;
    const contextRank = item && contextOrder.has(item.contextId) ? contextOrder.get(item.contextId) : contextOrder.size;
    const received = (item && item.receivedAt) || (decision && decision.decidedAt) || '';
    return [problem, priority, Severity.rank(severity), contextRank, received];
  }

  _entryOf({ item, decision, debriefItem }, rank, contexts) {
    const title = ModelText.clip((item && (item.title || item.senderName)) || (debriefItem && debriefItem.prompt) || 'An item', DigestService.TITLE_MAX);
    return {
      itemId: (item && item.id) || (debriefItem && debriefItem.itemId) || null,
      decisionId: (decision && decision.id) || (debriefItem && debriefItem.decisionId) || null,
      taskId: (item && item.taskId) || null,
      threadId: (item && item.threadId) || null,
      contextId: (item && item.contextId) || null,
      ...this._contextChip(item && item.contextId, contexts),
      title,
      line: ModelText.clip(this._lineOf(item, title), DigestService.LINE_MAX),
      rank,
    };
  }

  _lineOf(item, title) {
    if (!item) return title;
    const repeated = item.title && item.content && item.content.includes(item.title);
    const said = item.content && item.content !== item.title && !repeated ? `${item.title ? `${item.title}. ` : ''}${item.content}` : (item.content || item.title);
    return item.senderName ? `${item.senderName}: ${said || title}` : (said || title);
  }

  _pushMessage(digest) {
    const settings = this._settings.load();
    const lines = digest.entries.slice(0, DigestService.PUSH_LINES).map((entry) => entry.line || entry.title);
    if (digest.entries.length > DigestService.PUSH_LINES) lines.push(DigestService.MORE_IN_HUB);
    return {
      kind: PushKind.DIGEST,
      title: `Digest, ${PulseClock.clockText(digest.slotAt, settings.workHours.timeZone)}`,
      body: lines.join('\n'),
      refs: { digestId: digest.id },
    };
  }

  _deliveredTo(pushed) {
    const at = this._now().toISOString();
    return [
      ...(pushed.delivered || []).map((deviceId) => ({ deviceId, at, ok: true })),
      ...(pushed.failed || []).map((failure) => ({ deviceId: failure.deviceId, at, ok: false, error: failure.error })),
    ];
  }

  _isPriority(contactId) {
    try {
      return !!this._contacts && this._contacts.isPriority(contactId) === true;
    } catch (_) {
      return false;
    }
  }

  _contextList() {
    try {
      return (this._contexts && this._contexts.list()) || [];
    } catch (_) {
      return [];
    }
  }

  _contextChip(contextId, contexts) {
    const context = contextId ? contexts.find((candidate) => candidate.id === contextId) : null;
    if (!context) return {};
    return { contextName: context.name || null, contextColor: context.color || null };
  }
}

module.exports = DigestService;
