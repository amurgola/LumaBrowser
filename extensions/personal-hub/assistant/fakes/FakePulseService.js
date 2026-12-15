const ScriptedFake = require('./ScriptedFake');
const TimeWindows = require('../time/TimeWindows');
const StageCardKind = require('../models/StageCardKind');
const CardProducer = require('../models/CardProducer');
const RulingRequestKind = require('../models/RulingRequestKind');
const CardInputKind = require('../models/CardInputKind');
const PushKind = require('../models/PushKind');
const AssistantEvents = require('../events/AssistantEvents');

class FakePulseService extends ScriptedFake {
  constructor({ tasks = null, delegations = null, backlog = null, digests = null, requests = null, stage = null, push = null, digestTimes = [], ...options } = {}) {
    super(options);
    this._tasks = tasks;
    this._delegations = delegations;
    this._backlog = backlog;
    this._digests = digests;
    this._requests = requests;
    this._stage = stage;
    this._push = push;
    this._digestTimes = digestTimes;
    this._nextSlot = null;
    this.running = false;
  }

  start() {
    return this._call('start', [], () => { this.running = true; });
  }

  stop() {
    return this._call('stop', [], () => { this.running = false; });
  }

  async tick(at) {
    return this._call('tick', [at], () => this._tick(at ? new Date(at) : this._now()));
  }

  async offerNextTask({ excludeTaskIds = [] } = {}) {
    return this._call('offerNextTask', [{ excludeTaskIds }], async () => {
      const next = this._backlog ? await this._backlog.suggestNext({ excludeTaskIds }) : null;
      if (!next || !this._stage) return null;
      return this._stage.enqueue({
        id: this._id('card'), kind: StageCardKind.NEXT_TASK, producer: CardProducer.PULSE, title: 'Next task', lines: [next.reason],
        why: next.reason, links: { taskId: next.taskId }, createdAt: this._nowIso(),
        actions: [{ id: 'accept', label: 'Start it', primary: true }, { id: 'another', label: 'Another' }, { id: 'pick', label: 'Pick myself' }],
      });
    });
  }

  async pushInterrupt({ title, body = '', refs = {} }) {
    return this._call('pushInterrupt', [{ title, body, refs }], async () => (this._push
      ? this._push.push({ kind: PushKind.INTERRUPT, title, body, refs })
      : { delivered: [], failed: [] }));
  }

  handleCard(resolution) {
    return this._call('handleCard', [resolution], () => undefined);
  }

  async _tick(at) {
    const iso = at.toISOString();
    const resurfaced = this._tasks ? this._tasks.dueToResurface(iso).map((task) => this._resurface(task)) : [];
    const overdue = this._delegations ? this._delegations.checkOverdue(iso).map((delegation) => delegation.id) : [];
    const digestSlot = this._dueSlot(at);
    if (digestSlot) this._emit(AssistantEvents.DIGEST_DUE, { slotAt: digestSlot });
    if (digestSlot && this._digests) {
      const digest = await this._digests.build(digestSlot);
      if (digest.entries.length) await this._digests.deliver(digest.id);
    }
    const backlog = this._backlog ? await this._backlog.rank({ at: iso }) : [];
    this._emit(AssistantEvents.BACKLOG_RANKED, { backlog });
    return { at: iso, resurfaced, overdue, digestSlot, createdRecurring: [], backlog };
  }

  _resurface(task) {
    this._tasks.resurface(task.id);
    if (this._requests) {
      this._requests.ask({
        kind: RulingRequestKind.RESURFACED_TASK, prompt: `${task.title} is back. Do it now or park it again?`, requestedBy: CardProducer.PULSE,
        answers: [{ id: 'now', label: 'Work on it', primary: true }], input: { kind: CardInputKind.TIME, label: 'Park until' },
        links: { taskId: task.id }, dedupeKey: `resurfaced:${task.id}`,
      });
    }
    return task.id;
  }

  _dueSlot(at) {
    if (!this._digestTimes.length) return null;
    if (!this._nextSlot) this._nextSlot = TimeWindows.nextClockTime(new Date(at.getTime() - 1), this._digestTimes, 'UTC');
    if (at.getTime() < this._nextSlot.getTime()) return null;
    const slot = this._nextSlot.toISOString();
    this._nextSlot = TimeWindows.nextClockTime(at, this._digestTimes, 'UTC');
    return slot;
  }
}

module.exports = FakePulseService;
