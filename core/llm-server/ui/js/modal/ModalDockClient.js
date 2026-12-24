export default class ModalDockClient {
  static RESTORE = 'restore';
  static CLOSE = 'close';

  static _clients = new WeakMap();

  static of(api) {
    const dock = (api && api.modalDock) || null;
    if (!dock) return new ModalDockClient(null);
    if (!ModalDockClient._clients.has(dock)) ModalDockClient._clients.set(dock, new ModalDockClient(dock));
    return ModalDockClient._clients.get(dock);
  }

  constructor(dock) {
    this._dock = dock || null;
    this._modals = new Map();
    this._nextId = 1;
    this._listening = false;
  }

  get available() {
    return !!this._dock;
  }

  add(modal) {
    if (!this.available) return null;
    const id = String(this._nextId++);
    this._modals.set(id, { title: String(modal.title || ''), restore: modal.restore, close: modal.close });
    this._listen();
    this._report();
    return id;
  }

  remove(id) {
    if (this._modals.delete(id)) this._report();
  }

  _listen() {
    if (this._listening) return;
    this._listening = true;
    this._dock.onAction((message) => this._onAction(message || {}));
  }

  _onAction({ id, action }) {
    const modal = this._modals.get(String(id));
    if (!modal) return;
    if (action === ModalDockClient.RESTORE) modal.restore();
    else if (action === ModalDockClient.CLOSE) modal.close();
  }

  _report() {
    const entries = [...this._modals].map(([id, modal]) => ({ id, title: modal.title }));
    try { Promise.resolve(this._dock.set(entries)).catch(() => {}); } catch (_) {}
  }
}
