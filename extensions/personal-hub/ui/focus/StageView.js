import CardView from './CardView.js';
import SessionView from './SessionView.js';
import TaskPicker from './TaskPicker.js';

export default class StageView {
  static EVENTS = ['cardAction', 'openEvidence', 'submitInput', 'inputKey', 'choose', 'sessionAct', 'startOffer', 'startMatch', 'findInput', 'findKey'];

  constructor({ snapshot, task, inHand, unavailable, off = false, offTitle = '', offText = '', handlers, root }) {
    this._snapshot = snapshot;
    this._task = task;
    this._inHand = inHand;
    this._unavailable = unavailable;
    this._off = off;
    this._offTitle = offTitle;
    this._offText = offText;
    this._handlers = handlers;
    this._root = root;
    this._view = null;
  }

  row() {
    if (this._off) return { key: 'off', kind: 'off', title: this._offTitle, offText: this._offText };
    if (this._unavailable) return { key: 'unavailable', kind: 'unavailable', hint: this._unavailable };
    const { card, session } = this._snapshot;
    if (card) {
      const { answer, openUrl, now } = this._handlers;
      this._view = new CardView({ card, answer: (actionId, input) => answer(card.id, actionId, input), openUrl, now });
    } else if (session) {
      this._view = new SessionView({ session, task: this._task, act: this._handlers.act });
    } else {
      this._view = new TaskPicker({ inHand: this._inHand, tasks: this._handlers.tasks, start: this._handlers.start, root: this._root });
    }
    return this._view.row();
  }

  inFocusLine() {
    const snapshot = this._snapshot;
    if (this._off || this._unavailable || !snapshot || !snapshot.card || !snapshot.session) return '';
    return `In focus: ${SessionView.titleOf(snapshot.session, this._task)}`;
  }

  keys() {
    return this._view ? this._view.keys() : {};
  }

  focusTarget(root) {
    return this._view ? this._view.focusTarget(root) : null;
  }

  handle(name, item, event) {
    if (this._view && typeof this._view[name] === 'function') this._view[name](item, event);
  }
}
