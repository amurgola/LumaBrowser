import ByteFormatter from '../../format/ByteFormatter.js';
import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';

export default class GpuProcessPanel {
  static MARKUP = '<div class="gpu-procs-head"><span class="gpu-procs-title">What is using GPU memory</span>'
    + UiParts.button({ label: 'Refresh', on: 'refresh', tone: 'ghost', small: true, data: { 'gpu-refresh': '' } }) + '</div>'
    + '<div res-display="messageText" res-attr="{ class: messageClass }" res="messageText"></div>'
    + '<div class="gpu-procs-empty" res-display="emptyText" res="emptyText"></div>'
    + '<div class="gpu-procs-cards" res="cards" res-use="gpuCard" res-container></div>';

  static TEMPLATES = {
    gpuCard: '<div class="gpu-procs-group"><div class="gpu-procs-card"><span res-prop="name"></span>'
      + '<span res-display="item.free"> <span class="gpu-procs-free" res-prop="free"></span></span></div>'
      + '<ul class="gpu-procs-list" res-prop="processes" res-use="gpuProcRow" res-empty="gpuProcNone"></ul></div>',
    gpuProcNone: '<li class="gpu-proc gpu-proc--none">No process holds memory on this card.</li>',
    gpuProcRow: '<li class="gpu-proc" res-attr="{ \'data-pid\': pid }">'
      + '<span class="gpu-proc-who" res-attr="{ title: title }"><span class="gpu-proc-name" res-prop="program"></span>'
      + '<span class="gpu-proc-path" res-prop="path"></span></span>'
      + '<span class="gpu-proc-mem" res-prop="memory"></span>'
      + '<span class="gpu-proc-action">'
      + '<span class="gpu-proc-reason" res-display="item.locked" res-prop="reason"></span>'
      + '<button class="luma-btn luma-btn--sm danger" type="button" disabled res-display="item.ending">Ending...</button>'
      + UiParts.button({
        label: 'Confirm end', on: 'end', tone: 'danger', small: true, display: 'item.confirming',
        attrs: '\'data-gpu-end\': pid',
      })
      + UiParts.button({
        label: 'Cancel', on: 'cancel', tone: 'ghost', small: true, data: { 'gpu-cancel': '' },
        display: 'item.confirming',
      })
      + UiParts.button({
        label: 'End process', on: 'end', small: true, display: 'item.offered',
        attrs: '\'data-gpu-end\': pid, disabled: item.blocked',
      })
      + '</span></li>',
  };

  constructor(ctx) {
    this._ctx = ctx;
    this._view = null;
    this._listing = null;
    this._state = { confirmPid: null, busyPid: null, message: null };
  }

  static shortfallText(shortfall) {
    if (!shortfall) return null;
    const needed = Number(shortfall.neededMiB);
    const free = Number(shortfall.freeMiB);
    if (!Number.isFinite(needed) || !Number.isFinite(free) || needed <= free) return null;
    const format = (mib) => Math.round(mib).toLocaleString('en-US');
    return `The engine asked for ${format(needed)} MiB more on the card and found ${format(free)} MiB free: `
      + `free at least ${format(needed - free)} MiB, or ask for less.`;
  }

  available() {
    const api = this._ctx.api;
    return !!api && typeof api.listGpuProcesses === 'function';
  }

  async show(container) {
    if (!container || !this.available()) return;
    if (!this._view) this._mount(container);
    this._draw();
    await this._reload();
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  _mount(container) {
    this._view = new ResonantView({
      markup: GpuProcessPanel.MARKUP,
      templates: GpuProcessPanel.TEMPLATES,
      state: { messageText: '', messageClass: null, emptyText: 'Reading the cards...', cards: [] },
      handlers: {
        refresh: () => this._refresh(),
        cancel: () => this._setState({ confirmPid: null }),
        end: (item) => this._endClicked(Number(item.pid)),
      },
    }).mount(container);
  }

  async _reload() {
    try {
      this._listing = await this._ctx.api.listGpuProcesses();
    } catch (err) {
      this._listing = { available: false, cards: [], reason: (err && err.message) || 'the request failed' };
    }
    this._draw();
  }

  _refresh() {
    this._setState({ confirmPid: null, message: null });
    this._reload();
  }

  _endClicked(pid) {
    if (this._state.busyPid != null) return;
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
    this._draw();
  }

  _draw() {
    if (!this._view) return;
    const message = this._state.message;
    this._view.set({
      messageText: message && message.text ? message.text : '',
      messageClass: message ? `gpu-procs-msg gpu-procs-msg--${message.tone === 'bad' ? 'bad' : 'ok'}` : null,
      emptyText: this._emptyText(this._listing),
      cards: this._cards(this._listing),
    });
  }

  _emptyText(listing) {
    if (!listing) return 'Reading the cards...';
    if (!listing.available) return `Could not list GPU processes: ${listing.reason || 'nvidia-smi is not available'}.`;
    if (!listing.cards.length) return 'No NVIDIA card was found.';
    return '';
  }

  _cards(listing) {
    if (!listing || !listing.available) return [];
    return listing.cards.map((card, index) => ({
      key: card.busId || 'card' + index,
      name: card.name || card.busId,
      free: card.freeBytes != null ? `${ByteFormatter.bytes(card.freeBytes, { zero: '0 B' })} free of ${ByteFormatter.bytes(card.totalBytes)}` : '',
      processes: card.processes.map((process) => this._process(process)),
    }));
  }

  _process(process) {
    const pid = Number(process.pid);
    const state = this._state;
    const ending = process.canEnd && state.busyPid === pid;
    const confirming = process.canEnd && !ending && state.confirmPid === pid;
    return {
      key: 'pid' + pid,
      pid,
      title: `${process.name} (PID ${process.pid})`,
      program: process.program || process.name,
      path: process.path || process.name,
      memory: process.usedBytes == null ? 'unknown' : ByteFormatter.bytes(process.usedBytes, { zero: '0 B' }),
      locked: !process.canEnd,
      reason: process.reason || '',
      ending,
      confirming,
      offered: process.canEnd && !ending && !confirming,
      blocked: state.busyPid != null,
    };
  }
}
