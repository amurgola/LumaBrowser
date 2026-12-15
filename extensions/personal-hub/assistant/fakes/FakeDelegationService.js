const ScriptedFake = require('./ScriptedFake');
const Delegation = require('../models/Delegation');
const DelegationState = require('../models/DelegationState');
const Severity = require('../models/Severity');
const AssistantEvents = require('../events/AssistantEvents');

class FakeDelegationService extends ScriptedFake {
  static OUTAGE_MINUTES = 30;
  static ROUTINE_MINUTES = 2 * 24 * 60;

  constructor({ tasks = null, ...options } = {}) {
    super(options);
    this._tasks = tasks;
    this.delegations = new Map();
  }

  suggestCheckBack({ severity, at } = {}) {
    return this._call('suggestCheckBack', [{ severity, at }], () => {
      const outage = severity && Severity.isAtLeast(severity, Severity.DEGRADED);
      const minutes = outage ? FakeDelegationService.OUTAGE_MINUTES : FakeDelegationService.ROUTINE_MINUTES;
      const from = at ? new Date(at) : this._now();
      return { minutes, at: new Date(from.getTime() + minutes * 60000).toISOString() };
    });
  }

  async delegate(handOff) {
    return this._call('delegate', [handOff], () => {
      if (!handOff.checkBackAt) throw new Error('A hand-off needs a check-back time.');
      const delegation = Delegation.from({ ...handOff, id: this._id('del'), askedAt: this._nowIso(), state: DelegationState.WAITING });
      this.delegations.set(delegation.id, delegation);
      if (this._tasks) this._tasks.markWaiting(delegation.taskId);
      this._emit(AssistantEvents.TASK_DELEGATED, { delegation });
      return delegation;
    });
  }

  noticeReply({ item, result }) {
    return this._call('noticeReply', [{ item, result }], () => {
      const waiting = this._open().find((delegation) => delegation.contactId === item.contactId && (!result || !result.taskId || result.taskId === delegation.taskId));
      if (!waiting) return null;
      const answered = this._change(waiting.id, { state: DelegationState.ANSWERED, replyItemId: item.id, replyText: item.content, repliedAt: this._nowIso() });
      if (this._tasks) this._tasks.reopen(answered.taskId);
      this._emit(AssistantEvents.DELEGATION_ANSWERED, { delegation: answered, itemId: item.id });
      return answered;
    });
  }

  checkOverdue(at) {
    return this._call('checkOverdue', [at], () => {
      const now = at ? new Date(at).toISOString() : this._nowIso();
      return this._open().filter((delegation) => delegation.state === DelegationState.WAITING && delegation.checkBackAt <= now).map((delegation) => {
        const overdue = this._change(delegation.id, { state: DelegationState.OVERDUE });
        if (this._tasks) this._tasks.reopen(overdue.taskId);
        this._emit(AssistantEvents.DELEGATION_OVERDUE, { delegation: overdue });
        return overdue;
      });
    });
  }

  async nudge(delegationId) {
    return this._call('nudge', [delegationId], () => null);
  }

  extend(delegationId, checkBackAt) {
    return this._call('extend', [delegationId, checkBackAt], () => {
      const extended = this._change(delegationId, { state: DelegationState.WAITING, checkBackAt });
      if (this._tasks) this._tasks.markWaiting(extended.taskId);
      return extended;
    });
  }

  async reassign(delegationId, handOff) {
    return this._call('reassign', [delegationId, handOff], async () => {
      const closed = this.close(delegationId);
      return this.delegate({ ...handOff, taskId: closed.taskId, severity: closed.severity });
    });
  }

  takeOver(delegationId) {
    return this._call('takeOver', [delegationId], () => {
      const closed = this.close(delegationId);
      if (this._tasks) this._tasks.reopen(closed.taskId);
      return closed;
    });
  }

  close(delegationId) {
    return this._call('close', [delegationId], () => {
      const closed = this._change(delegationId, { state: DelegationState.DONE, closedAt: this._nowIso() });
      this._emit(AssistantEvents.DELEGATION_CLOSED, { delegation: closed });
      return closed;
    });
  }

  listOpen() {
    return this._call('listOpen', [], () => this._open());
  }

  handleCard(resolution) {
    return this._call('handleCard', [resolution], () => undefined);
  }

  _open() {
    return [...this.delegations.values()].filter((delegation) => delegation.state !== DelegationState.DONE);
  }

  _change(delegationId, changes) {
    const delegation = this.delegations.get(delegationId);
    if (!delegation) throw new Error(`No delegation ${delegationId}`);
    const changed = delegation.with(changes);
    this.delegations.set(delegationId, changed);
    return changed;
  }
}

module.exports = FakeDelegationService;
