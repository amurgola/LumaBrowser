import VoiceDownloadProgress from './VoiceDownloadProgress.js';
import VoicePanelWrite from './VoicePanelWrite.js';

export default class VoiceSetupRows {
  static FALLBACK_STT = { id: 'parakeet-tdt-0.6b-v3', name: 'Parakeet v3', sizeBytes: 465 * 1024 * 1024 };
  static FALLBACK_TTS = { id: 'kokoro-int8-multi-lang-v1_1', name: 'Kokoro', sizeBytes: 320 * 1024 * 1024 };
  static STT_DONE = { runtimeReady: true, models: [1] };

  constructor(api) {
    this._api = api;
    this._view = null;
    this._items = [];
    this._ttsOnly = false;
  }

  async render(view, views, purpose) {
    this._view = view;
    this._ttsOnly = purpose === 'read';
    const loaded = await this._views(views, this._ttsOnly);
    if (!loaded) { this._note('Could not read voice setup state.'); return; }
    const { stt, tts } = loaded;
    this._items = this.missingItems(stt, tts, this._ttsOnly);
    if (!tts.platformSupported) this._note('Text-to-speech has no prebuilt engine for this platform yet.');
    if (!this._items.length) { this._note(VoiceSetupRows._readyText(this._ttsOnly, false)); return; }
    this._list(this._items);
    if (this._api.voice.remote === true) { this._note(VoiceSetupRows._remoteText(stt, tts)); return; }
    this._write({ installShown: true, installLabel: VoiceSetupRows._installLabel(this._items.length) });
  }

  async install() {
    this._write({ installBusy: true });
    const unsubscribe = VoiceDownloadProgress.listen(this._api, (text) => this._note(text), {
      label: (evt) => (evt.payload && evt.payload.pkg) || evt.id || '',
    });
    try {
      for (const item of this._items) {
        this._note(item.label + '…');
        const r = await item.run();
        if (!r || r.success === false) {
          this._note('Failed: ' + ((r && r.error) || item.label));
          this._write({ installBusy: false });
          return;
        }
      }
      this._note(VoiceSetupRows._readyText(this._ttsOnly, true));
      this._write({ installShown: false, installBusy: false });
    } finally {
      if (unsubscribe) unsubscribe();
    }
  }

  missingItems(stt, tts, ttsOnly) {
    const voice = this._api.voice;
    const mb = (b) => Math.round((b || 0) / (1024 * 1024));
    const items = [];
    const sttEngine = stt.defaultEngine || 'sherpa';
    const sttNeedsSherpa = !ttsOnly && !stt.runtimeReady && sttEngine === 'sherpa';
    const ttsNeedsSherpa = tts.platformSupported && !tts.runtimeReady;
    if (!stt.runtimeReady && sttEngine === 'whisper') {
      items.push({ label: 'Speech recognition engine (whisper.cpp)', run: () => voice.stt.installRuntime(stt.recommendedRuntimeId || 'whisper-cpp-cpu') });
    }
    if (sttNeedsSherpa || ttsNeedsSherpa) {
      items.push({ label: 'Speech engine (sherpa-onnx, ~20 MB)', run: () => voice.tts.installRuntime() });
    } else if (!ttsOnly && tts.runtimeOutdated) {
      items.push({ label: 'Speech engine update (sherpa-onnx ' + (tts.runtimePinnedVersion || '') + ')', run: () => voice.tts.installRuntime() });
    }
    if (!(stt.models || []).length) {
      const want = VoiceSetupRows._recommended(stt, VoiceSetupRows.FALLBACK_STT);
      items.push({ label: 'Speech recognition model (' + want.name + ', ~' + mb(want.sizeBytes) + ' MB)', run: () => voice.stt.downloadModel(want.id) });
    }
    if (!(tts.models || []).length) {
      const want = VoiceSetupRows._recommended(tts, VoiceSetupRows.FALLBACK_TTS);
      items.push({ label: 'Voice (' + want.name + ', ~' + mb(want.sizeBytes) + ' MB)', run: () => voice.tts.downloadModel(want.id) });
    }
    return items;
  }

  async _views(views, ttsOnly) {
    let stt = ttsOnly ? VoiceSetupRows.STT_DONE : (views && views.stt);
    let tts = views && views.tts;
    if (stt && tts) return { stt, tts };
    try {
      [stt, tts] = await Promise.all([ttsOnly ? VoiceSetupRows.STT_DONE : this._api.voice.stt.getView(), this._api.voice.tts.getView()]);
      return { stt, tts };
    } catch (_) {
      return null;
    }
  }

  static _readyText(ttsOnly, justInstalled) {
    if (ttsOnly) return 'Ready: click play again to hear the reply.';
    return justInstalled ? 'Voice is ready: click the microphone to start talking.' : 'Voice is ready: click the microphone again to start.';
  }

  static _recommended(view, fallback) {
    return (view.modelCatalog || []).find((m) => m.id === view.recommendedModelId) || fallback;
  }

  static _remoteText(stt, tts) {
    return stt.shared === false || tts.shared === false
      ? 'The host is not sharing voice. Turn on "Voice" under Settings, Network Sharing, on the host computer.'
      : 'Not installed on the host yet. Open the chat on the host computer and click its microphone to download these, then try again here.';
  }

  static _installLabel(count) {
    return 'Download & set up (' + count + (count === 1 ? ' item)' : ' items)');
  }

  _list(items) {
    this._write({ setupListed: true, setupItems: items.map((item, index) => ({ key: index, label: item.label })) });
  }

  _note(text) {
    this._write({ note: text });
  }

  _write(values) {
    VoicePanelWrite.to(this._view, values);
  }
}
