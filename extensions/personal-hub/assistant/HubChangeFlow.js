class HubChangeFlow {
  static TASK_CHANGED = 'task.changed';
  static BOARD_CHANGED = 'board.changed';
  static CONTACT_CHANGED = 'contact.changed';
  static PRIORITY_REASONS = ['new', 'merged', 'affiliation', 'relation', 'identity', 'identity-moved', 'split', 'unmerged'];

  constructor({ services, steps, board }) {
    this._services = services;
    this._steps = steps;
    this._board = board;
  }

  handle(type, payload = {}) {
    if (type === HubChangeFlow.TASK_CHANGED) this._taskChanged(payload || {});
    if (type === HubChangeFlow.BOARD_CHANGED) this._boardChanged(payload || {});
    if (type === HubChangeFlow.CONTACT_CHANGED) this._contactChanged(payload || {});
  }

  _taskChanged({ reason, taskId = null, taskIds = null, sourceId = null }) {
    if (reason === 'moved') this._noticeDone([taskId, ...(taskIds || [])].filter(Boolean));
    if (reason === 'sync' && sourceId) this._noticeDone(this._tasksOf({ sourceId }));
  }

  _boardChanged({ reason }) {
    if (reason === 'columns') this._noticeDone(this._tasksOf({}));
  }

  _noticeDone(ids) {
    for (const id of ids) this._steps.run('notice a finished task', () => this._services.AssistantTaskStore.noticeDone(id));
  }

  _tasksOf(filter) {
    return this._steps.run('list the tasks to check', () => this._board.listTasks({ ...filter, includeHidden: true, includeHeld: true }).map((task) => task.id)) || [];
  }

  _contactChanged({ reason, contactId = null, fromId = null }) {
    if (!contactId) return;
    if (reason === 'merged' && fromId) this._steps.run('keep reply policies right after a merge', () => this._services.ReplyService.contactsMerged(contactId, fromId));
    if (reason === 'merged' && fromId) this._steps.run('keep the hand-off mark right after a merge', () => this._services.DelegationService.contactsMerged(contactId, fromId));
    if (HubChangeFlow.PRIORITY_REASONS.includes(reason)) this._steps.run('infer a contact\'s priority', () => this._services.ContactPriorityService.infer(contactId));
  }
}

module.exports = HubChangeFlow;
