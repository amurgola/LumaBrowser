import GpuProcessPanelHtml from './GpuProcessPanelHtml.js';

export default class GpuProcessPanel {
  constructor(ctx) {
    this._ctx = ctx;
    this._container = null;
    this._listing = null;
    this._state = { confirmPid: null, busyPid: null, message: null };
  }

  async mount(container) {
    const api = this._ctx.api;
    if (!container || !api || typeof api.listGpuProcesses !== 'function') return;
    this._container = container;
    container.hidden = false;
    container.addEventListener('click', (event) => this._onClick(event));
    this._render();
    await this._reload();
  }

  async _reload() {
    try {
      this._listing = await this._ctx.api.listGpuProcesses();
    } catch (err) {
      this._listing = { available: false, cards: [], reason: (err && err.message) || 'the request failed' };
    }
    this._render();
  }

  _onClick(event) {
    const target = event.target.closest('button');
    if (!target || target.disabled) return;
    if (target.hasAttribute('data-gpu-refresh')) this._refresh();
    else if (target.hasAttribute('data-gpu-cancel')) this._setState({ confirmPid: null });
    else if (target.hasAttribute('data-gpu-end')) this._endClicked(Number(target.getAttribute('data-gpu-end')));
  }

  _refresh() {
    this._setState({ confirmPid: null, message: null });
    this._reload();
  }

  _endClicked(pid) {
    if (this._state.confirmPid !== pid) {
      this._setState({ confirmPid: pid, message: null });
      return;
    }
    this._end(pid);
  }

  async _end(pid) {
    this._setState({ confirmPid: null, busyPid: pid, message: null });
    const message = await this._endProcess(pid);
    this._state = { ...this._state, busyPid: null, message };
    await this._reload();
  }

  async _endProcess(pid) {
    try {
      const res = await this._ctx.api.endGpuProcess(pid);
      if (res && res.success === false) return { tone: 'bad', text: res.error || 'The process could not be ended.' };
      const name = (res && res.name) || `Process ${pid}`;
      return { tone: 'ok', text: `Ended ${name}. Start the server again when you are ready.` };
    } catch (err) {
      return { tone: 'bad', text: (err && err.message) || 'The process could not be ended.' };
    }
  }

  _setState(patch) {
    this._state = { ...this._state, ...patch };
    this._render();
  }

  _render() {
    if (this._container) this._container.innerHTML = GpuProcessPanelHtml.html(this._listing, this._state);
  }
}
