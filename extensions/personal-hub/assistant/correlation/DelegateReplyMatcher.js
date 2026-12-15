const DelegationState = require('../models/DelegationState');
const ItemReading = require('./ItemReading');

class DelegateReplyMatcher {
  static WATCHED_STATES = [DelegationState.WAITING, DelegationState.OVERDUE];

  constructor({ items, tasks, model, judgement }) {
    this._items = items;
    this._tasks = tasks;
    this._model = model;
    this._judgement = judgement;
  }

  async match(item, waiting) {
    const handOffs = this._handOffsAnsweredBy(item, waiting || []);
    if (!handOffs.length) return null;
    return this._byConversation(item, handOffs)
      || this._onlyHandOff(item, handOffs)
      || this._byReading(item, handOffs);
  }

  _handOffsAnsweredBy(item, waiting) {
    if (ItemReading.isMachine(item) || !item.contactId) return [];
    return waiting
      .filter((delegation) => delegation.contactId === item.contactId && DelegateReplyMatcher.WATCHED_STATES.includes(delegation.state)
        && delegation.askedAt <= item.receivedAt)
      .map((delegation) => ({ delegation, task: this._tasks.get(delegation.taskId), items: this._items.byTask(delegation.taskId) }))
      .filter((entry) => entry.task);
  }

  _byConversation(item, handOffs) {
    if (!item.threadId) return null;
    const entry = handOffs.find((handOff) => handOff.items.some((linked) => linked.threadId === item.threadId));
    return entry ? this._found(entry, `${ItemReading.who(item)} answered in the conversation about this task, which was handed to them.`) : null;
  }

  _onlyHandOff(item, handOffs) {
    return handOffs.length === 1 ? this._found(handOffs[0], `A reply from ${ItemReading.who(item)}, who this task was handed to.`) : null;
  }

  async _byReading(item, handOffs) {
    const tasks = handOffs.map(({ task, items }) => ({ task, items }));
    const { result } = await this._model.judge(this._judgement, { item, candidates: [], tasks, fromDelegate: true });
    const entry = result && result.taskId ? handOffs.find((handOff) => handOff.task.id === result.taskId) : null;
    return entry ? this._found(entry, result.reason) : null;
  }

  _found({ delegation, task }, reason) {
    return { delegation, task, reason };
  }
}

module.exports = DelegateReplyMatcher;
