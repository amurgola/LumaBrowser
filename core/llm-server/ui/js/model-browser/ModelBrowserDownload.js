import ByteFormatter from '../format/ByteFormatter.js';

const IDLE = {
  running: false, percent: 0, indeterminate: false, subText: '', goDisabled: false,
  cancelLabel: 'Cancel', cancelDisabled: false, messages: [],
};

export default class ModelBrowserDownload {
  static RESUMES = 'progress is saved, downloading again resumes.';

  constructor(window, source) {
    this._window = window;
    this._source = source;
    this._refused = null;
    this._canceling = null;
    this._states = new Map();
  }

  sync() {
    const pick = this._window.pick();
    const bar = this._window.liveBar();
    if (!pick || !bar) return;
    const record = this._recordOf(pick);
    const words = this._source.words(pick);
    Object.assign(bar, IDLE, { goLabel: words.go, note: words.note || '' }, this._look(pick, record, words));
    this._announce(record, pick);
  }

  async start() {
    const pick = this._window.pick();
    if (!pick || this._running()) return;
    this._refused = null;
    this.sync();
    const result = await this._request(pick);
    const turnedDown = result && result.success === false && !result.canceled && !result.paused;
    const failed = this._recordOf(pick);
    if (turnedDown && !(failed && failed.state === 'failed')) this._refused = { key: this._source.keyOf(pick), text: result.error || '' };
    if (this._source.answered) this._source.answered(pick, result);
    this.sync();
  }

  cancel() {
    const pick = this._window.pick();
    const record = pick ? this._recordOf(pick) : null;
    if (!record || record.state !== 'progress' || this._canceling === record.id) return;
    this._canceling = record.id;
    try { this._window.rootApi().downloads.cancel(record.id); } catch (_) {}
    this.sync();
  }

  showModel() {
    const pick = this._window.pick();
    if (pick) this._source.show(pick, this._recordOf(pick));
  }

  _look(pick, record, words) {
    if (record && record.state === 'progress') return this._runningLook(record);
    if (this._refused && this._refused.key === this._source.keyOf(pick)) return ModelBrowserDownload._message('ms-bad', ModelBrowserDownload._failedText(this._refused.text));
    const other = this._running();
    if (other) return { goDisabled: true, ...ModelBrowserDownload._message('ms-dim', `${other.filename} is downloading. It is in Downloads and goes on if you close this; this one can start when it is done.`) };
    const stopped = record ? this._stoppedLook(pick, record, words) : {};
    return Object.keys(stopped).length || !this._source.has(pick) ? stopped : this._thereLook(pick, record, words);
  }

  _runningLook(record) {
    const canceling = this._canceling === record.id;
    const measured = record.total > 0;
    return {
      running: true,
      goDisabled: true,
      indeterminate: !measured,
      percent: measured ? Math.max(0, Math.min(1, record.received / record.total)) * 100 : 0,
      subText: [record.phase, ModelBrowserDownload._amount(record)].filter(Boolean).join(' · ') || '…',
      cancelLabel: canceling ? 'Canceling…' : 'Cancel',
      cancelDisabled: canceling,
    };
  }

  _stoppedLook(pick, record, words) {
    if (record.state === 'paused') return { goLabel: 'Resume', ...ModelBrowserDownload._message('ms-dim', `Paused: ${ModelBrowserDownload.RESUMES}`) };
    if (record.state === 'cancelled') return { goLabel: 'Resume', ...ModelBrowserDownload._message('ms-dim', `Canceled: ${ModelBrowserDownload.RESUMES}`) };
    if (record.state === 'failed') return ModelBrowserDownload._message('ms-bad', ModelBrowserDownload._failedText(record.error));
    if (record.state === 'done' && !record.missing) return this._thereLook(pick, record, words);
    return {};
  }

  _thereLook(pick, record, words) {
    const canShow = this._source.canShow(pick, record);
    return { goLabel: words.done, goDisabled: true, messages: canShow ? ModelBrowserDownload._message('ms-dim', '', true).messages : [] };
  }

  _announce(record, pick) {
    if (!record) return;
    const before = this._states.get(record.id);
    this._states.set(record.id, record.state);
    if (record.state !== 'progress' && this._canceling === record.id) this._canceling = null;
    if (!before || before === 'done' || record.state !== 'done') return;
    this._window.markDownloaded(pick);
    if (this._source.finished) this._source.finished(pick);
  }

  _recordOf(pick) {
    return this._window.downloads.newest((record) => record.group === this._source.group && this._source.isOf(record, pick));
  }

  _running() {
    return this._window.downloads.newest((record) => record.group === this._source.group && record.state === 'progress');
  }

  async _request(pick) {
    try {
      return await this._source.request(pick);
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  static _amount(record) {
    if (record.total > 0) return `${ByteFormatter.gb(record.received)} / ${ByteFormatter.gb(record.total)}`;
    return record.received > 0 ? `${ByteFormatter.gb(record.received)} downloaded` : '';
  }

  static _failedText(error) {
    return 'Download failed' + (error ? ': ' + error : '');
  }

  static _message(tone, text, canShow = false) {
    return { messages: [{ key: tone, tone, text, shows: canShow ? [{ key: 'show' }] : [] }] };
  }
}
