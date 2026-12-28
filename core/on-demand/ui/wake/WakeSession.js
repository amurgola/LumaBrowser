import IdleCue from '../../../llm-server/ui/js/voice/IdleCue.js';
import PcmScheduler from '../../../llm-server/ui/js/voice/PcmScheduler.js';
import OnDemandVoice from '../voice/OnDemandVoice.js';
import SpokenWakeCheck from './SpokenWakeCheck.js';
import WakeChime from './WakeChime.js';
import WakeTranscript from './WakeTranscript.js';

export default class WakeSession {
  static QUIET_MS = 8000;
  static FAILED_LINE = 'Sorry, that did not work.';

  constructor({ api, win, mic, hooks = {}, parts = {} }) {
    this._api = api;
    this._win = win;
    this._hooks = hooks;
    this._player = parts.player || new PcmScheduler(win.AudioContext);
    this._chime = new WakeChime(this._player);
    this._voice = OnDemandVoice.create({
      api,
      win,
      minWords: 1,
      talkOver: false,
      hooks: this._voiceHooks(),
      parts: { mic: mic.forVoice(), player: this._player, detector: parts.detector, now: parts.now },
    });
    this._waitCue = new IdleCue(this._player, () => this._voice.state === 'waiting');
    this._overheard = new SpokenWakeCheck({
      api,
      win,
      sampleRate: () => mic.sampleRate,
      earlyChecksMs: [],
      onText: (heard) => this._onOverheard(heard.text),
      parts: { now: parts.now },
    });
    this._request = '';
    this._reply = '';
    this._conversationId = null;
    this._sending = Promise.resolve();
    this._requestId = null;
    this._streaming = false;
    this._quietTimer = null;
    this._ended = false;
  }

  get state() {
    return this._voice.state;
  }

  async begin(frames) {
    this._chime.heard();
    this._voice.setSpeak(true);
    await this._voice.start();
    if (!this._voice.isOn()) { this.end(); return; }
    this._voice.beginCapture(frames);
  }

  interrupt({ stop = false, frames = [] } = {}) {
    if (this._ended) return;
    if (stop) { this.end(); return; }
    if (this._streaming) this._abortTurn();
    this._voice.stopSpeaking();
    this._voice.onTurnError();
    this._voice.beginCapture(frames);
  }

  get busy() {
    return !this._ended && (this._voice.state === 'waiting' || this._voice.state === 'speaking');
  }

  hearOver(frame) {
    if (this.busy) this._overheard.hear(frame);
  }

  handleChatEvent(evt) {
    if (!evt || evt.requestId !== this._requestId) return;
    const payload = evt.payload || {};
    if (evt.type === 'delta') this._onReplyText(payload.text);
    else if (evt.type === 'done') this._finishTurn();
    else if (evt.type === 'error') this._failTurn();
  }

  end() {
    if (this._ended) return;
    this._ended = true;
    this._disarmQuiet();
    this._waitCue.stop();
    if (this._streaming) this._abortTurn();
    this._voice.stop();
    this._chime.over();
    this._call('onEnd');
  }

  _voiceHooks() {
    return {
      onState: (state) => this._onVoiceState(state),
      onUtterance: (text) => this._onUtterance(text),
      onBargeIn: () => { if (this._streaming) this._abortTurn(); },
      onSetupNeeded: () => this.end(),
      onMicError: () => this.end(),
    };
  }

  _onReplyText(text) {
    this._reply += text || '';
    this._voice.onDelta(text);
  }

  _onOverheard(text) {
    if (!this.busy || WakeTranscript.echoes(text, this._reply)) return false;
    if (WakeTranscript.cutsOff(text)) { this.end(); return true; }
    if (WakeTranscript.opensWithPhrase(text)) { this._takeOver(WakeTranscript.command(text)); return true; }
    if (WakeTranscript.wordCount(text) >= 2) this._judge(text);
    return false;
  }

  async _judge(text) {
    const requestId = this._requestId;
    let forAssistant = false;
    try {
      forAssistant = (await this._api.wake.judge({ heard: text, reply: this._reply, request: this._request })) === true;
    } catch (_) {}
    if (forAssistant && this.busy && this._requestId === requestId) this._takeOver(text);
  }

  _takeOver(request) {
    if (this._streaming) this._abortTurn();
    this._voice.stopSpeaking();
    this._voice.onTurnError();
    if (request) this._submit(request);
  }

  _onVoiceState(state) {
    if (state !== 'waiting' && state !== 'speaking') this._overheard.reset();
    if (state === 'listening') this._armQuiet();
    else this._disarmQuiet();
    if (state === 'waiting') this._waitCue.start();
    else this._waitCue.stop();
    this._call('onState', state);
  }

  _onUtterance(text) {
    if (WakeTranscript.isStop(text)) {
      this.end();
      return false;
    }
    const request = WakeTranscript.command(text);
    if (!request) return false;
    this._submit(request);
    return true;
  }

  async _submit(text) {
    if (this._streaming) await this._abortTurn();
    const requestId = 'wake-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    this._requestId = requestId;
    this._request = text;
    this._reply = '';
    this._streaming = true;
    this._voice.setWaiting();
    const result = await this._send(requestId, text);
    if (result && result.success === false && this._requestId === requestId) this._failTurn();
  }

  _send(requestId, text) {
    const sent = this._sending.then(() => this._sendNow(requestId, text));
    this._sending = sent;
    return sent;
  }

  async _sendNow(requestId, text) {
    try {
      const result = await this._api.wake.send({ requestId, conversationId: this._conversationId, text });
      if (result && result.conversationId) this._conversationId = result.conversationId;
      return result;
    } catch (_) {
      return { success: false };
    }
  }

  _abortTurn() {
    this._streaming = false;
    this._requestId = null;
    return this._api.wake.abort().catch(() => {});
  }

  _finishTurn() {
    this._streaming = false;
    this._voice.onTurnDone();
  }

  _failTurn() {
    if (!this._streaming) return;
    this._streaming = false;
    this._voice.onDelta(WakeSession.FAILED_LINE);
    this._voice.onTurnDone();
  }

  _armQuiet() {
    this._disarmQuiet();
    this._quietTimer = this._win.setTimeout(() => this.end(), WakeSession.QUIET_MS);
  }

  _disarmQuiet() {
    if (!this._quietTimer) return;
    this._win.clearTimeout(this._quietTimer);
    this._quietTimer = null;
  }

  _call(name, ...args) {
    try { if (typeof this._hooks[name] === 'function') this._hooks[name](...args); } catch (_) {}
  }
}
