import Stylesheet from '../../../core/llm-server/ui/js/dom/Stylesheet.js';
import ByteFormatter from '../../../core/llm-server/ui/js/format/ByteFormatter.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SetupInvoke from '../../../core/llm-server/ui/js/setup-ui/extensions/SetupInvoke.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import UiTemplates from '../../../core/llm-server/ui/js/templates/UiTemplates.js';
import ClipAudio from './ClipAudio.js';
import ClipRecorder from './ClipRecorder.js';
import ClipTransport from './ClipTransport.js';
import EnginePanel from './EnginePanel.js';
import VoiceCard from './VoiceCard.js';
import VoiceForm from './VoiceForm.js';

export default class VoiceCloningTab {
  static TAB_ID = 'chatterbox-voice';
  static CSS_ID = 'cv-css';
  static CSS_HREF = '/llm-ui/ext/chatterbox-voice/setup-ui.css';
  static POLL_MS = 700;

  static HEAD = '<div class="luma-head"><div><h2 class="luma-title">Voice cloning</h2>'
    + '<p class="luma-sub">Clone a voice from a short recording and let voice conversations and read-aloud speak with it. '
    + 'Chatterbox (Resemble AI, MIT) and KittenTTS 2 (KittenML, community license) on the audio.cpp engine, fully local. '
    + 'Pick a voice here or under the microphone button in the chat.</p>'
    + '<div class="cv-attributions" res="attributions" res-use="chip" res-display="attributions.length > 0" res-container></div></div>'
    + '<div class="cv-head-actions">' + UiParts.button({ label: 'Add a voice', on: 'add', tone: 'primary' }) + '</div></div>';

  static NOTICE = '<div class="cv-notice" res-display="noticeTitle" res-style="noticeWarn ? \'warn\' : \'\'">'
    + '<div class="cv-notice-body"><div class="cv-notice-title" res="noticeTitle"></div>'
    + '<div class="cv-notice-lines" res="noticeLines" res-use="cvNoticeLine" res-container></div></div>'
    + UiParts.button({ label: 'Dismiss', on: 'dismiss' }) + '</div>';

  static NOTICE_LINE = '<div class="cv-notice-line" res-prop="text"></div>';

  static MARKUP = '<div class="luma-error" res="loadError" res-display="loadError"></div>'
    + '<div res-display="loaded && !loadError">'
    + VoiceCloningTab.HEAD + EnginePanel.MARKUP + VoiceCloningTab.NOTICE + VoiceForm.TEMPLATE
    + '<div class="luma-list" res="voices" res-use="cvVoice" res-use-by="kind" res-container></div>'
    + '</div>';

  static register(win) {
    if (!win.LumaSetupExt) {
      console.error('[chatterbox-voice] LumaSetupExt not present');
      return;
    }
    win.LumaSetupExt.registerTab({
      id: VoiceCloningTab.TAB_ID,
      label: 'Voice cloning',
      mount: (el, api) => { new VoiceCloningTab(el, api).mount(); },
    });
  }

  constructor(el, api) {
    this._el = el;
    this._inv = SetupInvoke.unwrapping(api);
    this._status = null;
    this._clip = null;
    this._previewing = null;
    this._previewRun = 0;
    this._cardPlayer = null;
    this._pollTimer = null;
    this._recorder = new ClipRecorder({
      onTick: (seconds, level) => this._setForm({ timerText: seconds.toFixed(1) + ' s', levelStyle: 'width:' + level + '%' }),
      onLimit: () => this._stopRecording(),
    });
    this._transport = new ClipTransport((transport) => this._setForm({
      clipReady: transport.ready, playLabel: transport.playLabel, clipTime: transport.timeText, clipLabel: transport.label,
    }));
    this._view = new ResonantView({
      markup: VoiceCloningTab.MARKUP,
      templates: { ...UiTemplates.TEMPLATES, ...EnginePanel.TEMPLATES, ...VoiceCard.TEMPLATES, cvNoticeLine: VoiceCloningTab.NOTICE_LINE },
      state: VoiceCloningTab._initialState(),
      handlers: this._handlers(),
    });
  }

  mount() {
    Stylesheet.link(VoiceCloningTab.CSS_ID, VoiceCloningTab.CSS_HREF);
    this._el.classList.add('luma-setup');
    this._view.mount(this._el);
    return this.refresh();
  }

  settled() {
    return this._view.settled();
  }

  async refresh() {
    try {
      this._status = await this._inv('status');
    } catch (e) {
      this._view.set({ loadError: 'Failed to load voice cloning: ' + e.message });
      return;
    }
    this._view.set({ loaded: true, loadError: '', attributions: this._status.attributions || [], ...EnginePanel.state(this._status) });
    this._showVoices();
    this._schedulePoll();
  }

  async run(action, payload) {
    this._setNotice(null);
    try { await this._inv(action, payload); } catch (e) {
      this._setNotice({ warn: true, title: action.replace('.', ' ') + ' failed', lines: [e.message] });
    }
    await this.refresh();
  }

  openForm(voice) {
    this._discardClip();
    const draft = VoiceForm.draft(voice, this._status);
    const clipLabel = draft.clipLabel;
    this._view.set({ formOpen: true, form: draft });
    this._showVoices();
    this._transport.unload();
    this._transport.setLabel(clipLabel);
    if (voice) this._loadSavedClip(voice.id);
  }

  closeForm() {
    this._stopRecording({ keep: false });
    this._transport.unload();
    this._discardClip();
    this._view.set({ formOpen: false, form: VoiceForm.draft(null, this._status) });
    this._showVoices();
  }

  async saveForm() {
    this._stopRecording();
    const draft = this._view.state.form;
    const collected = VoiceForm.collect(draft, this._clip ? ClipAudio.toBase64(this._clip.wav) : null);
    this._setForm({ error: collected.error || '' });
    if (collected.error) return;
    this._setForm({ saving: true, submitLabel: 'Saving…' });
    try {
      await this._saveVoice(draft, collected.payload);
      this._setNotice({
        title: (draft.editing ? 'Saved' : 'Created') + ' voice "' + collected.payload.name + '"',
        lines: draft.editing ? [] : ['Click Preview to hear it. The first preview loads the model.'],
      });
      this.closeForm();
      await this.refresh();
    } catch (e) {
      this._setForm({ error: e.message, saving: false, submitLabel: VoiceForm.submitLabel(draft.editing) });
    }
  }

  async transcribe() {
    this._stopRecording();
    const draft = this._view.state.form;
    this._setForm({ error: '' });
    if (!this._clip && !draft.editing) { this._setForm({ error: 'Record a reference clip or choose an audio file first.' }); return; }
    const payload = { language: draft.language };
    if (this._clip) payload.audioBase64 = ClipAudio.toBase64(this._clip.wav); else payload.id = draft.id;
    this._setForm({ transcribing: true, transcribeNote: 'Transcribing… (the first run loads the recognizer)' });
    try {
      const result = await this._inv('voices.transcribe', payload);
      if (!result.text) { this._setForm({ transcribeNote: 'Nothing recognized. Is the clip speech?' }); return; }
      this._setForm({
        referenceText: result.text,
        transcribeNote: 'Transcribed in ' + (result.durationMs / 1000).toFixed(1) + ' s. Fix anything the recognizer got wrong.',
      });
    } catch (e) {
      this._setForm({ error: e.message, transcribeNote: '' });
    } finally {
      this._setForm({ transcribing: false });
    }
  }

  async preview(voice) {
    if (this._previewing === voice.id) { this._cancelPreview(); return; }
    if (this._previewing) return;
    if (this._stopCardSound(voice.id, 'preview')) { this._showVoices(); return; }
    await this._renderPreview(voice);
  }

  async playClip(voice) {
    if (this._stopCardSound(voice.id, 'clip')) { this._showVoices(); return; }
    try {
      const result = await this._inv('voices.clip', { id: voice.id });
      this._playOnCard(voice.id, 'clip', result.wavBase64);
    } catch (e) {
      this._setNotice({ warn: true, title: 'Could not play the clip', lines: [e.message] });
    }
    this._showVoices();
  }

  _handlers() {
    return {
      add: () => this.openForm(null),
      dismiss: () => this._setNotice(null),
      cloneModel: () => this.run('clone.model', { id: this._view.state.cloneModelId }),
      runtimeUse: (row) => this.run('runtime.prefer', { id: row.id }),
      runtimeInstall: (row) => this.run('runtime.install', { id: row.id }),
      runtimeRemove: (row) => this._confirmThen('Remove ' + row.name + '?', 'runtime.uninstall', { id: row.id }),
      modelDelete: (row) => this._confirmThen('Delete ' + row.name + ' (' + ByteFormatter.bytes(row.sizeBytes) + ')?', 'model.delete', { id: row.id }),
      modelCancel: () => this.run('model.cancel'),
      modelDownload: (row) => this.run('model.download', { id: row.id }),
      kittenPreset: (row) => this.run('kitten.preset', { name: row.preset }),
      playClip: (row) => this.playClip(row.voice),
      preview: (row) => this.preview(row.voice),
      use: (row) => this.run('voices.use', { id: row.id }),
      edit: (row) => this.openForm(row.voice),
      remove: (row) => this._confirmThen('Delete voice "' + row.name + '"?', 'voices.delete', { id: row.id }),
      record: () => this._toggleRecording(),
      chooseFile: (_none, event) => this._loadFile(event.target.files && event.target.files[0]),
      clipPlay: () => this._transport.togglePlay(),
      clipStop: () => this._transport.stop(),
      transcribe: () => this.transcribe(),
      cancel: () => this.closeForm(),
      save: (_none, event) => { event.preventDefault(); this.saveForm(); },
    };
  }

  async _renderPreview(voice) {
    const run = ++this._previewRun;
    this._previewing = voice.id;
    this._setNotice(null);
    this._showVoices();
    try {
      const result = await this._inv('voices.preview', { id: voice.id });
      if (run !== this._previewRun) return;
      this._playOnCard(voice.id, 'preview', result.wavBase64);
      this._setNotice({ title: 'Preview of "' + voice.name + '"', lines: VoiceCloningTab._previewLines(result) });
    } catch (e) {
      if (run === this._previewRun) this._setNotice({ warn: true, title: 'Preview failed', lines: [e.message] });
    } finally {
      if (run === this._previewRun) { this._previewing = null; this._showVoices(); }
    }
  }

  _cancelPreview() {
    this._previewRun++;
    this._previewing = null;
    this._showVoices();
  }

  async _confirmThen(question, action, payload) {
    if (await window.LumaModal.confirm(question)) await this.run(action, payload);
  }

  async _saveVoice(draft, payload) {
    if (draft.editing) await this._inv('voices.update', { id: draft.id, patch: payload, audioBase64: payload.audioBase64 });
    else await this._inv('voices.create', { ...payload, makeDefault: !!draft.makeDefault });
  }

  async _loadSavedClip(id) {
    try {
      const result = await this._inv('voices.clip', { id });
      if (this._view.state.form.id !== id) return;
      this._transport.load(ClipAudio.dataUrl(result.wavBase64), 'Saved clip: ' + result.seconds + ' s' + (result.hz ? ', ~' + result.hz + ' Hz' : ''));
    } catch (e) {
      if (this._view.state.form.id === id) this._transport.setLabel('Saved clip unavailable: ' + e.message);
    }
  }

  async _toggleRecording() {
    if (this._recorder.recording) { this._stopRecording(); return; }
    this._setForm({ error: '' });
    try {
      await this._recorder.start();
    } catch (e) {
      this._setForm({ error: e.message });
      return;
    }
    this._setForm({ recordLabel: 'Stop recording', recording: true });
  }

  _stopRecording({ keep = true } = {}) {
    if (!this._recorder.recording) return;
    const samples = this._recorder.stop();
    this._setForm({ recordLabel: 'Record again', recording: false, levelStyle: 'width:0' });
    if (keep && samples) {
      this._useSamples(samples).catch((e) => this._setForm({ error: 'Could not keep the recording: ' + e.message }));
    }
  }

  async _loadFile(file) {
    if (!file) return;
    this._setForm({ error: '' });
    try { await this._useSamples(await ClipAudio.decode(await file.arrayBuffer())); } catch (e) {
      this._setForm({ error: 'Could not decode that file: ' + e.message });
    }
  }

  async _useSamples(samples) {
    const limits = (this._status && this._status.limits) || VoiceForm.DEFAULT_LIMITS;
    const maxSamples = limits.maxRefSec * ClipAudio.RATE;
    const kept = samples.length > maxSamples ? samples.subarray(0, maxSamples) : samples;
    const wav = ClipAudio.encodeWav(kept, ClipAudio.RATE);
    this._discardClip();
    this._clip = { wav, seconds: kept.length / ClipAudio.RATE, url: URL.createObjectURL(new Blob([wav], { type: 'audio/wav' })) };
    this._transport.load(this._clip.url, 'New clip: ' + this._clip.seconds.toFixed(1) + ' s'
      + (samples.length !== kept.length ? ' (trimmed to ' + limits.maxRefSec + ' s)' : ''));
    this._setForm({ timerText: this._clip.seconds.toFixed(1) + ' s', measureText: 'Measuring the clip…' });
    await this._measure(wav);
  }

  async _measure(wav) {
    try {
      const analysis = await this._inv('voices.analyze', { audioBase64: ClipAudio.toBase64(wav) });
      if (this._view.state.formOpen) this._setForm({ measureText: VoiceForm.measureText(analysis) });
    } catch (_) {
      this._setForm({ measureText: '' });
    }
  }

  _discardClip() {
    if (this._clip && this._clip.url) URL.revokeObjectURL(this._clip.url);
    this._clip = null;
  }

  _playOnCard(id, kind, wavBase64) {
    this._stopCardSound();
    const audio = new Audio(ClipAudio.dataUrl(wavBase64));
    this._cardPlayer = { id, kind, audio };
    audio.addEventListener('ended', () => {
      if (this._cardPlayer && this._cardPlayer.audio === audio) { this._cardPlayer = null; this._showVoices(); }
    });
    audio.play().catch(() => {});
  }

  _stopCardSound(id, kind) {
    const player = this._cardPlayer;
    if (!player) return false;
    try { player.audio.pause(); } catch (_) {}
    this._cardPlayer = null;
    return player.id === id && player.kind === kind;
  }

  _playingId(kind) {
    return this._cardPlayer && this._cardPlayer.kind === kind ? this._cardPlayer.id : null;
  }

  _showVoices() {
    if (!this._status) return;
    this._view.set({
      voices: VoiceCard.rows(this._status, this._view.state.formOpen, {
        activeVoiceId: this._status.activeVoiceId,
        previewing: this._previewing,
        playingClipId: this._playingId('clip'),
        playingPreviewId: this._playingId('preview'),
      }),
    });
  }

  _setNotice(notice) {
    this._view.set({
      noticeTitle: notice ? notice.title : '',
      noticeWarn: !!(notice && notice.warn),
      noticeLines: notice ? (notice.lines || []).map((text, index) => ({ key: 'line' + index, text })) : [],
    });
  }

  _setForm(change) {
    Object.assign(this._view.state.form, change);
  }

  _schedulePoll() {
    clearTimeout(this._pollTimer);
    const jobs = (this._status && this._status.jobs) || {};
    const busy = (jobs.runtime && !jobs.runtime.done) || (jobs.model && !jobs.model.done);
    if (!busy || !this._el.isConnected) return;
    this._pollTimer = setTimeout(() => this.refresh(), VoiceCloningTab.POLL_MS);
  }

  static _initialState() {
    return {
      loaded: false, loadError: '', attributions: [],
      engineBadge: '', runtimes: [], models: [], cloneModels: [], cloneModelId: '', cpuBuild: false,
      noticeTitle: '', noticeWarn: false, noticeLines: [],
      formOpen: false, form: VoiceForm.draft(null, null),
      voices: [],
    };
  }

  static _previewLines(result) {
    const lines = [result.seconds.toFixed(1) + ' s of audio in ' + (result.ms / 1000).toFixed(1) + ' s'
      + (result.ms > 1500 ? ' (the first run loads the model)' : '')];
    if (result.hz && result.refHz) {
      const ratio = result.hz / result.refHz;
      lines.push('Pitch: preview ~' + result.hz + ' Hz, your clip ~' + result.refHz + ' Hz'
        + (ratio > 1.15 ? '. The clone is noticeably higher: re-record with the microphone in this form (raw capture, no noise suppression), or check that the uploaded file was not sped up.'
          : ratio < 0.87 ? '. The clone is noticeably lower than the clip.' : ' (matching).'));
    }
    return lines;
  }
}
