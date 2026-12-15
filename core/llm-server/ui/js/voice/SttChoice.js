import VoiceRadioRow from './VoiceRadioRow.js';
import VoiceDownloadProgress from './VoiceDownloadProgress.js';
import VoicePanelWrite from './VoicePanelWrite.js';

export default class SttChoice {
  static GROUP = 'cm-voice-stt-sel';
  static SCOPES = ['stt-model', 'stt-runtime'];

  constructor(api) {
    this._api = api;
    this._switching = false;
    this._view = null;
    this._sttView = null;
    this._entries = new Map();
  }

  async render(view) {
    this._view = view;
    if (this._api.voice.remote === true) return;
    let sttView;
    try { sttView = await this._api.voice.stt.getView(); } catch (_) { return; }
    if (!sttView || !sttView.success || !view.isMounted) return;
    const entries = sttView.modelCatalog || [];
    if (!entries.length) return;
    this._sttView = sttView;
    this._entries = new Map(entries.map((entry) => [entry.id, { entry, have: SttChoice.installedFor(entry, sttView) }]));
    VoicePanelWrite.to(view, { sttRows: [VoiceRadioRow.heading('sec', 'Speech recognition'), ...entries.map((entry) => SttChoice._row(entry, sttView))] });
  }

  static installedFor(entry, view) {
    return (view.models || []).find((m) => m.id === entry.id || (entry.file && m.name === entry.file)) || null;
  }

  static _row(entry, view) {
    const have = SttChoice.installedFor(entry, view);
    return VoiceRadioRow.row({
      key: entry.id,
      group: SttChoice.GROUP,
      text: entry.name + (have ? '' : VoiceRadioRow.downloadSuffix(entry.sizeBytes)),
      checked: !!(have && view.defaultModelPath && have.path === view.defaultModelPath),
      title: VoiceRadioRow.tooltip(entry),
    });
  }

  async pick(row) {
    const known = this._entries.get(row.key);
    if (this._switching || !known) return;
    const { entry, have } = known;
    this._switching = true;
    VoiceRadioRow.choose(this._view.state.sttRows, row);
    const unsubscribe = VoiceDownloadProgress.listen(this._api, (text) => this._note(text), {
      accept: (evt) => SttChoice.SCOPES.includes(evt.scope),
      label: (evt) => (evt.payload && evt.payload.pkg) || entry.name,
    });
    try {
      await this._switchTo(entry, have, row);
    } finally {
      if (unsubscribe) unsubscribe();
      this._switching = false;
    }
  }

  async _switchTo(entry, have, row) {
    const view = this._sttView;
    if (!(await this._ensureRuntime(entry, view))) return;
    const target = have || await this._download(entry, row);
    if (!target) return;
    if (target.path) await this._api.voice.stt.setDefaultModel(target.path);
    view.defaultModelPath = target.path;
    this._api.voice.stt.prewarm().catch(() => {});
    this._note('Recognition set to ' + entry.name + '.');
  }

  async _ensureRuntime(entry, view) {
    const sherpa = entry.engine === 'sherpa';
    if (sherpa ? view.sherpaRuntimeReady : view.whisperRuntimeReady) return true;
    this._note('Installing the speech engine…');
    const runtimeId = sherpa ? 'sherpa-onnx' : (view.recommendedWhisperRuntimeId || 'whisper-cpp-cpu');
    const r = await this._api.voice.stt.installRuntime(runtimeId);
    if (!r || r.success === false) { this._note('Engine install failed: ' + ((r && r.error) || 'unknown error')); return false; }
    if (sherpa) view.sherpaRuntimeReady = true;
    else view.whisperRuntimeReady = true;
    return true;
  }

  async _download(entry, row) {
    this._note('Downloading ' + entry.name + '…');
    const r = await this._api.voice.stt.downloadModel(entry.id);
    if (!r || r.success === false) { this._note('Download failed: ' + ((r && r.error) || 'unknown error')); return null; }
    row.text = entry.name;
    return { path: r.destPath || r.dir };
  }

  _note(text) {
    VoicePanelWrite.to(this._view, { note: text });
  }
}
