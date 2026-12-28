import SpokenWakeCheck from './SpokenWakeCheck.js';
import WakeMic from './WakeMic.js';
import WakeSession from './WakeSession.js';

export default class WakeController {
  static LEAD_MS = 400;
  static KEEP_WARM_MS = 60 * 1000;

  static create({ api, win, hooks = {}, parts = {} }) {
    if (!api || !api.wake || !api.voice) return null;
    return new WakeController({ api, win, hooks, parts });
  }

  constructor({ api, win, hooks, parts }) {
    this._api = api;
    this._win = win;
    this._hooks = hooks;
    this._mic = parts.mic || new WakeMic(win);
    this._makeSession = parts.session || ((options) => new WakeSession(options));
    this._spoken = parts.spoken || new SpokenWakeCheck({ api, win, sampleRate: () => this._mic.sampleRate, onWake: (wake) => this._onWake(wake) });
    this._state = null;
    this._panelListening = false;
    this._armed = false;
    this._armTurn = 0;
    this._session = null;
    this._guarding = false;
    this._warmTimer = null;
  }

  get phase() {
    if (this._session) return 'session';
    return this._armed ? 'armed' : 'off';
  }

  start() {
    this._api.wake.onState((state) => this._setState(state));
    this._api.wake.onDetected((wake) => this._onWake(wake));
    this._api.wake.onChatEvent((evt) => { if (this._session) this._session.handleChatEvent(evt); });
    return this.refresh();
  }

  async refresh() {
    try {
      this._setState(await this._api.wake.getState());
    } catch (_) {}
  }

  setPanelListening(on) {
    this._panelListening = !!on;
    if (this._panelListening && this._session) this._session.end();
    this._sync();
  }

  _setState(state) {
    this._state = state || null;
    if (this._session && !(this._state && this._state.enabled)) this._session.end();
    this._sync();
  }

  _sync() {
    if (this._session) return;
    const want = !!(this._state && this._state.ready) && !this._panelListening;
    if (want && !this._armed) this._arm();
    else if (!want && this._armed) this._disarm();
  }

  async _arm() {
    const turn = ++this._armTurn;
    this._armed = true;
    const listening = (await this._openMic()) && (await this._api.wake.listen().catch(() => false));
    if (turn !== this._armTurn) return;
    if (!listening) { this._disarm(); return; }
    this._spoken.reset();
    this._mic.feedSpotter((frame, sampleRate) => this._hear(frame, sampleRate));
    this._keepWarm(true);
    this._changed();
  }

  _keepWarm(on) {
    if (this._warmTimer) this._win.clearInterval(this._warmTimer);
    this._warmTimer = on ? this._win.setInterval(() => this._warmVoice(), WakeController.KEEP_WARM_MS) : null;
    if (on) this._warmVoice();
  }

  _hear(frame, sampleRate) {
    this._api.wake.audio(frame, sampleRate);
    this._spoken.hear(frame);
  }

  async _openMic() {
    try {
      await this._mic.open();
      return true;
    } catch (err) {
      this._api.wake.microphoneFailed((err && err.message) || String(err));
      return false;
    }
  }

  _disarm() {
    this._armTurn++;
    this._armed = false;
    this._keepWarm(false);
    this._mic.feedSpotter(null);
    this._api.wake.pause();
    this._mic.close();
    this._changed();
  }

  _onWake(wake) {
    if (this._session) { this._interruptSession(wake); return; }
    if (!this._armed) return;
    if (wake && wake.stop) { this._api.wake.listen().catch(() => {}); return; }
    this._armed = false;
    this._armTurn++;
    this._mic.feedSpotter(null);
    this._api.wake.pause();
    this._keepWarm(false);
    this._warmVoice();
    const frames = this._mic.recent((Number(wake && wake.startedAgoMs) || 0) + WakeController.LEAD_MS);
    this._session = this._makeSession({ api: this._api, win: this._win, mic: this._mic, hooks: { onEnd: () => this._onSessionEnd(), onState: () => this._guardSession() } });
    this._changed();
    this._session.begin(frames);
  }

  _guardSession() {
    const guard = !!(this._session && this._session.busy);
    if (guard === this._guarding) return;
    this._guarding = guard;
    if (!guard) { this._mic.feedSpotter(null); this._api.wake.pause(); return; }
    this._mic.feedSpotter((frame) => this._session.hearOver(frame));
    this._api.wake.listen().then((listening) => {
      if (listening && this._guarding) this._mic.feedSpotter((frame, sampleRate) => this._hearOver(frame, sampleRate));
    }).catch(() => {});
  }

  _hearOver(frame, sampleRate) {
    this._api.wake.audio(frame, sampleRate);
    this._session.hearOver(frame);
  }

  _interruptSession(wake) {
    if (!this._guarding) return;
    this._guarding = false;
    this._mic.feedSpotter(null);
    const frames = this._mic.recent((Number(wake && wake.startedAgoMs) || 0) + WakeController.LEAD_MS);
    this._session.interrupt({ stop: !!(wake && wake.stop), frames });
    this._guardSession();
  }

  _onSessionEnd() {
    this._session = null;
    this._guarding = false;
    this._changed();
    this._sync();
    if (!this._armed) this._mic.close();
  }

  _warmVoice() {
    for (const warm of [this._api.voice.sttPrewarm, this._api.voice.ttsPrewarm]) {
      try { Promise.resolve(warm()).catch(() => {}); } catch (_) {}
    }
  }

  _changed() {
    try { if (typeof this._hooks.onChange === 'function') this._hooks.onChange(this.phase); } catch (_) {}
  }
}
