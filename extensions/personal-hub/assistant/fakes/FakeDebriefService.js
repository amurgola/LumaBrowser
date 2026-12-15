const ScriptedFake = require('./ScriptedFake');
const DebriefItem = require('../models/DebriefItem');
const DebriefKind = require('../models/DebriefKind');
const DebriefAction = require('../models/DebriefAction');
const DebriefState = require('../models/DebriefState');
const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const Delivery = require('../models/Delivery');
const AssistantEvents = require('../events/AssistantEvents');

class FakeDebriefService extends ScriptedFake {
  static ANSWERS = {
    Classify: [DebriefAction.MARK_IMPORTANT, DebriefAction.MAKE_TASK, DebriefAction.DISMISS, DebriefAction.BLOCK_SENDER],
    Confirm: [DebriefAction.MAKE_TASK, DebriefAction.DELEGATE, DebriefAction.DISMISS],
    Inform: [DebriefAction.DISMISS],
  };

  constructor({ stage = null, cap = 3, ...options } = {}) {
    super(options);
    this._stage = stage;
    this._cap = cap;
    this.items = new Map();
  }

  hold({ item, decision, kind = DebriefKind.CLASSIFY }) {
    return this._call('hold', [{ item, decision, kind }], () => {
      const held = DebriefItem.from({
        id: this._id('deb'), kind, prompt: item.title || item.content || 'Held item', allowedAnswers: FakeDebriefService.ANSWERS[kind],
        itemId: item.id, decisionId: decision ? decision.id : null, incidentId: item.incidentId || null, heldAt: this._nowIso(),
      });
      this.items.set(held.id, held);
      this._emit(AssistantEvents.ITEM_HELD, { debriefItem: held });
      return held;
    });
  }

  async atBoundary(boundary) {
    return this._call('atBoundary', [boundary], () => {
      for (const item of this._inState(DebriefState.SHOWN)) this.items.set(item.id, item.with({ state: DebriefState.HELD }));
      const ranked = this._rank(this._inState(DebriefState.HELD));
      const shown = ranked.slice(0, this._cap).map((item, rank) => this._show(item, rank));
      ranked.slice(this._cap).forEach((item, offset) => this.items.set(item.id, item.with({ rank: this._cap + offset })));
      return shown;
    });
  }

  answer(debriefItemId, { action }) {
    return this._call('answer', [debriefItemId, { action }], () => {
      const current = this.items.get(debriefItemId);
      if (!current.allowedAnswers.includes(action)) throw new Error(`${action} is not an allowed answer`);
      const answered = current.with({ state: DebriefState.ANSWERED, answer: action, answeredAt: this._nowIso() });
      this.items.set(answered.id, answered);
      this._emit(AssistantEvents.DEBRIEF_ANSWERED, { debriefItem: answered, answer: action });
      return answered;
    });
  }

  releaseToDigest() {
    return this._call('releaseToDigest', [], () => this._inState(DebriefState.HELD).map((item) => {
      const digested = item.with({ state: DebriefState.DIGESTED });
      this.items.set(item.id, digested);
      return digested;
    }));
  }

  handleCard(resolution) {
    return this._call('handleCard', [resolution], () => {
      const id = resolution.card.links && resolution.card.links.debriefItemId;
      return id && DebriefAction.has(resolution.actionId) ? this.answer(id, { action: resolution.actionId }) : undefined;
    });
  }

  _inState(state) {
    return [...this.items.values()].filter((item) => item.state === state).sort((a, b) => a.heldAt.localeCompare(b.heldAt));
  }

  _rank(held) {
    return this._answers.has('rank') ? this._answers.get('rank')(held) : held;
  }

  _show(item, rank) {
    const shown = item.with({ state: DebriefState.SHOWN, shownAt: this._nowIso(), rank });
    this.items.set(shown.id, shown);
    if (this._stage) {
      this._stage.enqueue({
        id: this._id('card'), kind: StageCardKind.DEBRIEF, producer: CardProducer.DEBRIEF, title: shown.prompt, delivery: Delivery.BOUNDARY,
        actions: shown.allowedAnswers.map((answer, index) => ({ id: answer, label: answer, primary: index === 0 })),
        links: { debriefItemId: shown.id, itemId: shown.itemId, decisionId: shown.decisionId }, correction: !!shown.decisionId,
        rank, createdAt: this._nowIso(),
      });
    }
    return shown;
  }
}

module.exports = FakeDebriefService;
