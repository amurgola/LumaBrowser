import FocusTimer from './FocusTimer.js';

export default class SessionView {
  static UNTITLED = 'Focus session';

  constructor({ session, task, act }) {
    this._session = session;
    this._task = task;
    this._act = act;
  }

  row() {
    return {
      key: `session:${this._session.id}`,
      kind: 'session',
      sessionId: this._session.id,
      sessionState: this._session.state,
      title: SessionView.titleOf(this._session, this._task),
      where: this._where(),
      timer: FocusTimer.line(this._session),
      actions: this._plan().map(({ name, label, key, primary }) => ({ key: name, name, label, letter: key, primary })),
    };
  }

  sessionAct(action) {
    this._act(action.name);
  }

  static titleOf(session, task) {
    return (task && task.title) || (session && session.title) || SessionView.UNTITLED;
  }

  focusTarget(root) {
    return root.querySelector('.hub-fx-actions .hub-primary');
  }

  keys() {
    const keys = {};
    for (const action of this._plan()) {
      keys[action.key.toLowerCase()] = () => this._act(action.name);
      if (action.primary) keys.Enter = keys[action.key.toLowerCase()];
    }
    return keys;
  }

  _plan() {
    const first = this._session.state === 'Break'
      ? { name: 'resume', label: 'Keep working', key: 'K', primary: true }
      : { name: 'takeBreak', label: 'Take the break', key: 'B', primary: false };
    return [first, { name: 'skip', label: 'Skip to another task', key: 'S', primary: false }, { name: 'end', label: 'Done', key: 'D', primary: false }];
  }

  _where() {
    const task = this._task;
    return task ? [task.sourceLabel, task.listName].filter(Boolean).join(' / ') : '';
  }
}
