import ChatIcons from '../ChatIcons.js';
import ByteFormatter from '../../format/ByteFormatter.js';

export default class RuntimeFixCard {
  constructor(ctx) {
    this._ctx = ctx;
    this._installing = false;
  }

  static MARKUP = '<div class="cm-fix" res-display="fixShown"><div class="cm-fix-note" res-display="fixNote" res="fixNote"></div>'
    + '<button class="cm-fix-btn" res-display="fixOffered" res-style="fixBusy ? \'busy\' : \'\'" res-attr="{ disabled: fixBusy }" '
    + `res-onclick="res.installRuntime">${ChatIcons.download}<span res="fixLabel"></span></button>`
    + '<div class="cm-fix-status" res-display="fixOffered" res="fixStatus"></div></div>';

  static model(m) {
    const meta = m && m.errorMeta;
    const shown = !!(meta && meta.code === 'RUNTIME_NOT_INSTALLED' && meta.runtimeId);
    const name = (shown && meta.runtimeName) || 'runtime';
    const offered = shown && meta.installable !== false;
    return {
      fixShown: shown,
      fixNote: shown && !offered ? name + ' has no auto-installable build. Install it from Advanced / Setup.' : '',
      fixOffered: offered,
      fixLabel: 'Download ' + name,
      fixBusy: !!(m && m._fixBusy),
      fixStatus: (m && m._fixStatus) || '',
    };
  }

  handlers(m, turn) {
    return { installRuntime: () => this._install(m, turn) };
  }

  static progressText(type, p) {
    const fmt = (n) => ByteFormatter.bytes(n, { zero: '' });
    if (type === 'start') return 'Resolving release…';
    if (type === 'resolved') return 'Downloading ' + ((p.asset && p.asset.name) || '') + '…';
    if (type === 'download') {
      return p.total
        ? 'Downloading… ' + fmt(p.received) + ' / ' + fmt(p.total) + ' (' + Math.round((100 * p.received) / p.total) + '%)'
        : 'Downloading… ' + fmt(p.received);
    }
    if (type === 'extract') return p.phase === 'done' ? 'Verifying…' : 'Extracting…';
    if (type === 'finalize') return 'Installed. Retrying…';
    if (type === 'error') return 'Failed: ' + (p.message || 'unknown error');
    return null;
  }

  async _install(m, turn) {
    const { api, state } = this._ctx;
    const meta = m.errorMeta;
    if (this._installing || state.streaming || !meta) return;
    this._installing = true;
    RuntimeFixCard._show(m, turn, { _fixBusy: true, _fixStatus: 'Starting…' });
    const off = api.onRuntimeEvent(({ id, type, payload }) => {
      if (id !== meta.runtimeId) return;
      const text = RuntimeFixCard.progressText(type, payload || {});
      if (text != null) RuntimeFixCard._show(m, turn, { _fixStatus: text });
    });
    try {
      await this._runInstall(m, meta, turn);
    } finally {
      if (typeof off === 'function') off();
      this._installing = false;
    }
  }

  async _runInstall(m, meta, turn) {
    try {
      const res = await this._ctx.api.installRuntime(meta.runtimeId);
      if (!res || !res.success) {
        RuntimeFixCard._fail(m, turn, (res && res.error) || 'unknown error');
        return;
      }
      RuntimeFixCard._show(m, turn, { _fixStatus: 'Installed. Retrying…' });
      this._ctx.sender.regenerate(m);
    } catch (err) {
      RuntimeFixCard._fail(m, turn, (err && err.message) || 'unknown error');
    }
  }

  static _fail(m, turn, reason) {
    RuntimeFixCard._show(m, turn, { _fixBusy: false, _fixStatus: 'Install failed: ' + reason });
  }

  static _show(m, turn, progress) {
    Object.assign(m, progress);
    turn.set({ fixBusy: !!m._fixBusy, fixStatus: m._fixStatus || '' });
  }
}
