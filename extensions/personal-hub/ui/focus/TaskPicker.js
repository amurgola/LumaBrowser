export default class TaskPicker {
  static MAX_MATCHES = 5;
  static NO_MATCH = 'No open task has that in its name.';
  static OFF_BOARD_WHERE = 'Not on the board';

  constructor({ inHand, tasks, start, root }) {
    this._inHand = inHand;
    this._tasks = tasks;
    this._start = start;
    this._root = root;
    this._open = null;
  }

  row() {
    const inHand = this._inHand;
    return {
      key: `picker:${inHand ? inHand.id : ''}`,
      kind: 'picker',
      hasOffer: !!inHand,
      offerId: inHand ? inHand.id : null,
      offerTitle: inHand ? (inHand.title || 'Untitled task') : '',
      offerWhere: inHand ? TaskPicker._where(inHand) : '',
      findLabel: inHand ? 'Or find another task' : 'Find a task',
      query: '',
      matches: [],
    };
  }

  focusTarget(root) {
    return (this._inHand && root.querySelector('.hub-fx-offer .hub-primary')) || this._field();
  }

  keys() {
    const keys = { '/': () => { const field = this._field(); if (field) field.focus(); } };
    if (this._inHand) keys.Enter = () => this.startOffer();
    return keys;
  }

  startOffer() {
    this._start({ taskId: this._inHand.id });
  }

  startMatch(match) {
    this._start(match.offBoard ? { title: match.typed } : { taskId: match.taskId });
  }

  async findInput(row) {
    const query = row.query;
    const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) {
      row.matches = [];
      return;
    }
    if (!this._open) this._open = await this._tasks();
    if (row.query !== query) return;
    const found = this._open.filter((task) => words.every((word) => String(task.title || '').toLowerCase().includes(word)));
    row.matches = TaskPicker._matchRows(found.slice(0, TaskPicker.MAX_MATCHES), String(query).trim());
  }

  findKey(row, event) {
    const first = (row.matches || []).find((match) => match.kind !== 'hint');
    if (!first) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.startMatch(first);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      const button = this._root.querySelector('.hub-fx-match');
      if (button) button.focus();
    }
  }

  static _matchRows(tasks, typed) {
    const rows = typed && !tasks.length ? [{ key: 'hint', kind: 'hint', text: TaskPicker.NO_MATCH }] : [];
    for (const task of tasks) {
      rows.push({ key: `task:${task.id}`, kind: '', taskId: task.id, title: task.title || 'Untitled task', where: TaskPicker._where(task), offBoard: false, typed: '' });
    }
    if (typed) rows.push({ key: 'offBoard', kind: '', taskId: null, title: `Start on "${typed}"`, where: TaskPicker.OFF_BOARD_WHERE, offBoard: true, typed });
    return rows;
  }

  _field() {
    return this._root.querySelector('#hub-fx-find');
  }

  static _where(task) {
    return [task.sourceLabel, task.listName].filter(Boolean).join(' / ');
  }
}
