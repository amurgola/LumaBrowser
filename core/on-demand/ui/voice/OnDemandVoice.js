import MicCapture from '../../../llm-server/ui/js/voice/MicCapture.js';
import PcmScheduler from '../../../llm-server/ui/js/voice/PcmScheduler.js';
import SpeechStreamChunker from '../../../llm-server/ui/js/voice/SpeechStreamChunker.js';
import VoiceActivityDetector from '../../../llm-server/ui/js/voice/VoiceActivityDetector.js';
import WavEncoder from '../../../llm-server/ui/js/voice/WavEncoder.js';

export default class OnDemandVoice {
  static MIN_UTTERANCE_MS = 350;
  static MIN_WORDS = 2;
  static SETTLE_MS = 400;
  static TTS_STALE_MS = 60 * 1000;
  static PARTIAL_EVERY_MS = 1200;
  static PARTIAL_MIN_MS = 600;
  static SETUP_CODES = ['NO_STT_MODEL', 'STT_RUNTIME_MISSING'];
  static NOISE_MARKS = /\[[^\]]*\]|\([^)]*\)/g;

  static create({ api, win, hooks = {}, parts = {}, minWords = OnDemandVoice.MIN_WORDS, talkOver = true }) {
    if (!api || !api.voice) return null;
    return new OnDemandVoice({ api, win, hooks, parts, minWords, talkOver });
  }

  constructor({ api, win, hooks, parts, minWords = OnDemandVoice.MIN_WORDS, talkOver = true }) {
    this._api = api;
    this._hooks = hooks;
    this._minWords = minWords;
    this._talkOver = talkOver;
    this._deafUntil = 0;
    this._mic = parts.mic || new MicCapture(win.AudioContext);
    this._detector = parts.detector || new VoiceActivityDetector();
    this._player = parts.player || new PcmScheduler(win.AudioContext);
    this._now = parts.now || (() => win.performance.now());
    this._chunker = new SpeechStreamChunker();
    this._state = 'off';
    this._speakOn = false;
    this._unsubTts = null;
    this._lastAudioStart = 0;
    this._partialTimer = null;
    this._partialBusy = false;
    this._partialGen = 0;
    this._ttsSeq = 0;
    this._pendingTts = new Map();
    this._turnOver = false;
  }

  get state() {
    return this._state;
  }

  isOn() {
    return this._state !== 'off';
  }

  speaks() {
    return this._speakOn;
  }

  async start() {
    if (this._state !== 'off') return;
    this._setState('starting');
    try {
      await this._mic.start((f32) => this._handleFrame(f32));
    } catch (err) {
      this._setState('off');
      this._call('onMicError', err);
      return;
    }
    this._detector.reset();
    if (!this._unsubTts) this._unsubTts = this._api.voice.onTtsEvent((evt) => this._onTtsEvent(evt));
    this._setState('listening');
  }

  stop() {
    this._stopPartials();
    this._silence();
    this._mic.stop();
    this._detector.reset();
    if (this._unsubTts) {
      try { this._unsubTts(); } catch (_) {}
      this._unsubTts = null;
    }
    this._call('onPartial', null);
    this._setState('off');
  }

  beginCapture(frames) {
    if (this._state !== 'listening') return;
    this._deafUntil = 0;
    this._detector.begin(frames, this._now());
    this._onSpeechStart(false);
  }

  setSpeak(on) {
    this._speakOn = !!on;
    if (!this._speakOn) this.stopSpeaking();
  }

  setWaiting() {
    if (this._state === 'off') return;
    this._chunker.reset();
    this._turnOver = false;
    this._setState('waiting');
  }

  onDelta(text) {
    if (this._state === 'off' || !text || !this._speakOn) return;
    this._speakAll(this._chunker.push(text));
  }

  onTurnDone() {
    if (this._state === 'off') return;
    this._turnOver = true;
    if (this._speakOn) this._speakAll(this._chunker.flush());
    this._maybeFinishSpeaking();
  }

  onTurnError() {
    if (this._state === 'off') return;
    this._resetTurn();
    if (this._state === 'waiting' || this._state === 'speaking') this._setState('listening');
  }

  stopSpeaking() {
    this._silence();
    if (this._state === 'speaking') this._setState('listening');
  }

  _call(name, ...args) {
    try { if (typeof this._hooks[name] === 'function') return this._hooks[name](...args); } catch (_) {}
    return undefined;
  }

  _setState(s) {
    if (this._state === s) return;
    const wasBusy = OnDemandVoice._busy(this._state);
    this._state = s;
    if (!this._talkOver && wasBusy && s === 'listening') this._deafUntil = this._now() + OnDemandVoice.SETTLE_MS;
    this._call('onState', s);
  }

  _resetTurn() {
    this._chunker.reset();
    this._turnOver = false;
  }

  _silence() {
    this._player.stop();
    for (const id of this._pendingTts.keys()) this._api.voice.synthesizeAbort(id).catch(() => {});
    this._pendingTts.clear();
    this._resetTurn();
  }

  _handleFrame(f32) {
    if (this._state === 'off' || this._state === 'starting' || this._state === 'transcribing') return;
    const now = this._now();
    if (!this._talkOver && this._deafTo(now)) return;
    const speaking = this._state === 'speaking';
    const event = this._detector.process(f32, now, { speaking, lastAudioStart: this._lastAudioStart });
    if (event === 'start') this._onSpeechStart(speaking);
    else if (event === 'end') this._endUtterance();
  }

  _deafTo(now) {
    const settling = this._state === 'listening' && now < this._deafUntil;
    if (!OnDemandVoice._busy(this._state) && !settling) return false;
    this._detector.reset();
    return true;
  }

  static _busy(state) {
    return state === 'waiting' || state === 'speaking';
  }

  _onSpeechStart(bargeIn) {
    if (bargeIn) this._bargeIn();
    this._setState('capturing');
    this._startPartials();
  }

  _bargeIn() {
    this._player.stop();
    for (const id of this._pendingTts.keys()) this._api.voice.synthesizeAbort(id).catch(() => {});
    this._pendingTts.clear();
    this._call('onBargeIn');
    this._resetTurn();
  }

  async _endUtterance() {
    const utt = this._detector.takeUtterance();
    this._partialGen++;
    this._stopPartials();
    if (!utt) return;
    if (VoiceActivityDetector.durationMs(utt.frames) < OnDemandVoice.MIN_UTTERANCE_MS) return this._backToListening();
    this._setState('transcribing');
    const text = await this._transcribe(utt.frames);
    if (text === null || this._state === 'off') return undefined;
    if (OnDemandVoice._wordCount(text) < this._minWords) return this._backToListening();
    this._call('onPartial', null);
    this._silence();
    this._setState('waiting');
    if (this._call('onUtterance', text) === false && this._state === 'waiting') this._setState('listening');
    return undefined;
  }

  _backToListening() {
    this._call('onPartial', null);
    this._setState('listening');
  }

  async _transcribe(frames) {
    try {
      const r = await this._api.voice.transcribe(WavEncoder.encode(frames, this._mic.sampleRate));
      if (r && r.success) return (r.text || '').trim();
      if (r && r.code && OnDemandVoice.SETUP_CODES.includes(r.code)) {
        this.stop();
        this._call('onSetupNeeded', r.code);
        return null;
      }
    } catch (_) {}
    return '';
  }

  static _wordCount(text) {
    const cleaned = text.replace(OnDemandVoice.NOISE_MARKS, '').trim();
    return cleaned ? cleaned.split(/\s+/).length : 0;
  }

  _startPartials() {
    this._stopPartials();
    this._call('onPartial', '');
    this._partialTimer = setInterval(() => this._runPartial(), OnDemandVoice.PARTIAL_EVERY_MS);
  }

  _stopPartials() {
    if (!this._partialTimer) return;
    clearInterval(this._partialTimer);
    this._partialTimer = null;
  }

  async _runPartial() {
    if (this._state !== 'capturing' || !this._detector.capture || this._partialBusy) return;
    const frames = this._detector.capture.frames.slice();
    if (VoiceActivityDetector.durationMs(frames) < OnDemandVoice.PARTIAL_MIN_MS) return;
    this._partialBusy = true;
    const gen = this._partialGen;
    try {
      const r = await this._api.voice.transcribe(WavEncoder.encode(frames, this._mic.sampleRate));
      if (gen !== this._partialGen || this._state !== 'capturing') return;
      const t = r && r.success ? (r.text || '').replace(OnDemandVoice.NOISE_MARKS, '').trim() : '';
      if (t) this._call('onPartial', t);
    } catch (_) {
    } finally {
      this._partialBusy = false;
    }
  }

  _speakAll(chunks) {
    for (const text of chunks) this._speak(text);
  }

  _speak(text) {
    const requestId = 'od-' + Date.now() + '-' + (this._ttsSeq++);
    this._pendingTts.set(requestId, true);
    if (this._state === 'waiting') this._setState('speaking');
    setTimeout(() => this._dropPending(requestId), OnDemandVoice.TTS_STALE_MS);
    this._api.voice.synthesize({ requestId, text })
      .then((r) => { if (!r || r.success === false) this._dropPending(requestId); })
      .catch(() => this._dropPending(requestId));
  }

  _dropPending(requestId) {
    if (!this._pendingTts.has(requestId)) return;
    this._pendingTts.delete(requestId);
    this._maybeFinishSpeaking();
  }

  _onTtsEvent(evt) {
    if (!evt || !this._pendingTts.has(evt.requestId)) return;
    if (evt.type === 'chunk') this._playChunk(evt.requestId, evt.payload);
    else if (evt.type === 'done' || evt.type === 'error') this._dropPending(evt.requestId);
  }

  _playChunk(requestId, payload) {
    if (this._state === 'off') return;
    if (!this._player.schedule(requestId, payload, () => this._maybeFinishSpeaking())) return;
    if (this._state === 'waiting') this._setState('speaking');
    this._lastAudioStart = this._now();
  }

  _maybeFinishSpeaking() {
    if (this._state !== 'speaking' && this._state !== 'waiting') return;
    if (!this._turnOver) return;
    if (this._pendingTts.size > 0 || this._player.liveCount > 0) return;
    this._resetTurn();
    this._setState('listening');
  }
}
