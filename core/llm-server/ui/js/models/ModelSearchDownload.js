import ByteFormatter from '../format/ByteFormatter.js';
import ShowModelEvent from './ShowModelEvent.js';

export default class ModelSearchDownload {
  constructor(search) {
    this._search = search;
    this._bar = null;
    this._canceled = false;
    this._companionLabel = '';
    this._partLabel = '';
    this._destPath = null;
  }

  async start() {
    const state = this._search.state;
    const bar = this._search.liveBar();
    if (!state || !state.sel || state.downloading || !bar) return;
    const sel = state.sel;
    this._bar = bar;
    this._begin(state);
    this._search.setModelEventOff(this._search.api().onModelEvent((event) => this._onModelEvent(event)));
    const result = await this._request(sel);
    this._finish(result);
  }

  cancel() {
    if (!this._bar || this._canceled) return;
    this._canceled = true;
    try { this._search.api().cancelModelDownload(); } catch (_) {}
    Object.assign(this._bar, { cancelDisabled: true, cancelLabel: 'Canceling…' });
  }

  showModel() {
    if (!this._destPath) return;
    this._search.close();
    ShowModelEvent.dispatch(window, this._destPath);
  }

  _begin(state) {
    state.downloading = true;
    Object.assign(this._bar, { goDisabled: true, running: true, messages: [] });
  }

  _onModelEvent(event) {
    if (!event || !this._search.state) return;
    const payload = event.payload;
    if (event.type === 'resume') this._bar.subText = this._partLabel + 'Resuming…';
    else if (event.type === 'part' && payload) this._onPart(payload);
    else if (event.type === 'companion-start' && payload) this._onCompanion(payload);
    else if (event.type === 'download' && payload) this._onProgress(payload);
    else if (event.type === 'verify' && payload) this._onVerify(payload);
  }

  _onVerify({ read, total }) {
    this._showFraction(total ? read / total : null);
    this._bar.subText = this._prefix() + 'Verifying ' + ByteFormatter.gb(read) + (total ? ' / ' + ByteFormatter.gb(total) : '');
  }

  _onPart(payload) {
    this._partLabel = 'Part ' + payload.index + '/' + payload.count + ' · ';
    this._bar.subText = this._partLabel + '…';
  }

  _onCompanion(payload) {
    this._companionLabel = payload.label || 'companion file';
    this._partLabel = '';
    this._bar.subText = 'Downloading ' + this._companionLabel + '…';
  }

  _onProgress({ received, total }) {
    this._showFraction(total ? received / total : null);
    this._bar.subText = this._prefix() + ByteFormatter.gb(received) + (total ? ' / ' + ByteFormatter.gb(total) : ' downloaded');
  }

  _showFraction(fraction) {
    this._bar.indeterminate = fraction == null;
    if (fraction != null) this._bar.percent = Math.max(0, Math.min(1, fraction)) * 100;
  }

  _prefix() {
    return this._companionLabel
      ? this._companionLabel.charAt(0).toUpperCase() + this._companionLabel.slice(1) + ' · '
      : this._partLabel;
  }

  async _request(sel) {
    const args = sel.mlx
      ? { mlx: true, repoId: sel.repoId }
      : { url: sel.url, filename: sel.file, parts: sel.parts || undefined, totalBytes: sel.approxBytes };
    try {
      return await this._search.api().downloadModel(args);
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      this._search.setModelEventOff(null);
    }
  }

  _finish(result) {
    const state = this._search.state;
    if (!state) return;
    state.downloading = false;
    this._bar.running = false;
    if (this._canceled || (result && result.canceled)) {
      this._message('ms-dim', 'Canceled: progress is saved, downloading again resumes.', false);
      return;
    }
    if (!result || !result.success) {
      this._message('ms-bad', 'Download failed' + (result && result.error ? ': ' + result.error : ''), false);
      return;
    }
    this._destPath = result.destPath || null;
    this._message('ms-ok', 'Downloaded to your models folder.', !!this._destPath);
    this._bar.goLabel = 'Downloaded';
    try { window.dispatchEvent(new CustomEvent('luma-models-changed')); } catch (_) {}
  }

  _message(tone, text, canShow) {
    if (tone !== 'ms-ok') this._bar.goDisabled = false;
    this._bar.messages = [{ key: tone, tone, text, shows: canShow ? [{ key: 'show' }] : [] }];
  }
}
