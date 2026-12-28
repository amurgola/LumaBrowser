import VoiceActivityDetector from '../../../llm-server/ui/js/voice/VoiceActivityDetector.js';
import WavEncoder from '../../../llm-server/ui/js/voice/WavEncoder.js';
import WakeTranscript from './WakeTranscript.js';

export default class SpokenWakeCheck {
  static EARLY_CHECKS_MS = [900, 1700];
  static MIN_SPEECH_MS = 400;

  constructor({ api, win, sampleRate, onWake = () => {}, onText = null, earlyChecksMs = SpokenWakeCheck.EARLY_CHECKS_MS, parts = {} }) {
    this._api = api;
    this._sampleRate = sampleRate;
    this._onText = onText || ((heard) => SpokenWakeCheck._wakeOn(heard, onWake));
    this._earlyChecksMs = earlyChecksMs;
    this._detector = parts.detector || new VoiceActivityDetector();
    this._now = parts.now || (() => win.performance.now());
    this._earlyChecks = 0;
    this._woke = false;
    this._round = 0;
    this._checks = Promise.resolve();
  }

  hear(frame) {
    if (this._woke) return;
    const now = this._now();
    const event = this._detector.process(frame, now);
    if (event === 'start') this._earlyChecks = 0;
    if (event === 'end') this._checkEnded();
    else this._checkEarly(now);
  }

  reset() {
    this._round++;
    this._woke = false;
    this._detector.reset();
    this._earlyChecks = 0;
  }

  static _wakeOn({ text, startedAgoMs }, onWake) {
    if (!WakeTranscript.opensWithPhrase(text)) return false;
    onWake({ startedAgoMs });
    return true;
  }

  _checkEarly(now) {
    const capture = this._detector.capture;
    const due = this._earlyChecksMs[this._earlyChecks];
    if (!capture || due === undefined || now - capture.startedAt < due) return;
    this._earlyChecks++;
    this._queue(capture.frames.slice(), capture.startedAt);
  }

  _checkEnded() {
    const utterance = this._detector.takeUtterance();
    if (utterance) this._queue(utterance.frames, utterance.startedAt);
  }

  _queue(frames, startedAt) {
    const round = this._round;
    this._checks = this._checks.then(() => this._check(frames, startedAt, round)).catch(() => {});
  }

  async _check(frames, startedAt, round) {
    if (round !== this._round || VoiceActivityDetector.durationMs(frames) < SpokenWakeCheck.MIN_SPEECH_MS) return;
    const text = await this._transcribe(frames);
    if (round !== this._round || !text) return;
    const startedAgoMs = Math.max(0, this._now() - startedAt) + VoiceActivityDetector.PRE_ROLL_MS;
    if (this._onText({ text, startedAgoMs }) !== true || round !== this._round) return;
    this._round++;
    this._woke = true;
  }

  async _transcribe(frames) {
    try {
      const result = await this._api.voice.transcribe(WavEncoder.encode(frames, this._sampleRate()));
      return result && result.success ? String(result.text || '') : '';
    } catch (_) {
      return '';
    }
  }
}
