export default class SaveNote {
  static STOPPED_TEXT = 'Saved. The running model was stopped so the new settings can apply; it relaunches automatically on your next chat message.';

  constructor(head, showStopped) {
    this._head = head;
    this._showStopped = showStopped;
  }

  show(serverStopped) {
    this._showStopped(!!serverStopped);
    if (serverStopped) this._head.hideSaved();
    else this._head.flashSaved();
  }
}
