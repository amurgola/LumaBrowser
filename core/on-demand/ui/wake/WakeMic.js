import MicCapture from '../../../llm-server/ui/js/voice/MicCapture.js';
import VoiceActivityDetector from '../../../llm-server/ui/js/voice/VoiceActivityDetector.js';

export default class WakeMic {
  static MEMORY_MS = 12000;

  constructor(win, capture = null) {
    this._capture = capture || new MicCapture(win.AudioContext);
    this._open = null;
    this._memory = [];
    this._spotter = null;
    this._voice = null;
  }

  get sampleRate() {
    return this._capture.sampleRate;
  }

  open() {
    if (!this._open) {
      this._open = this._capture.start((frame) => this._onFrame(frame)).catch((err) => {
        this._open = null;
        throw err;
      });
    }
    return this._open;
  }

  close() {
    this._capture.stop();
    this._open = null;
    this._memory = [];
    this._spotter = null;
    this._voice = null;
  }

  feedSpotter(onFrame) {
    this._spotter = onFrame;
  }

  recent(ms) {
    const frames = Math.ceil((ms / 1000) * this.sampleRate / VoiceActivityDetector.FRAME_SAMPLES);
    return frames > 0 ? this._memory.slice(-frames) : [];
  }

  forVoice() {
    const mic = this;
    return {
      get sampleRate() { return mic.sampleRate; },
      start: async (onFrame) => {
        await mic.open();
        mic._voice = onFrame;
      },
      stop: () => { mic._voice = null; },
    };
  }

  _onFrame(frame) {
    const copy = new Float32Array(frame);
    this._remember(copy);
    if (this._spotter) this._spotter(copy, this.sampleRate);
    if (this._voice) this._voice(copy);
  }

  _remember(frame) {
    this._memory.push(frame);
    const keep = Math.ceil((WakeMic.MEMORY_MS / 1000) * this.sampleRate / VoiceActivityDetector.FRAME_SAMPLES);
    while (this._memory.length > keep) this._memory.shift();
  }
}
