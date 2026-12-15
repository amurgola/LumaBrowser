export default class SoundPlayer {
  static VOICES = {
    'break-in': [
      { hz: 587.33, at: 0, length: 0.2, gain: 0.2, wave: 'triangle' },
      { hz: 880, at: 0.16, length: 0.28, gain: 0.2, wave: 'triangle' },
      { hz: 587.33, at: 0.62, length: 0.2, gain: 0.2, wave: 'triangle' },
      { hz: 880, at: 0.78, length: 0.34, gain: 0.2, wave: 'triangle' },
    ],
    ruling: [
      { hz: 659.25, at: 0, length: 0.42, gain: 0.16, wave: 'sine' },
      { hz: 523.25, at: 0.3, length: 0.7, gain: 0.16, wave: 'sine' },
    ],
    interval: [
      { hz: 392, at: 0, length: 1.4, gain: 0.08, wave: 'sine' },
    ],
  };
  static ATTACK_S = 0.015;
  static SILENT = 0.0001;

  constructor(win = globalThis.window) {
    this._win = win;
    this._context = null;
  }

  play(soundId) {
    const notes = SoundPlayer.VOICES[soundId];
    if (!notes) return false;
    const context = this._audio();
    if (!context) return false;
    if (context.state === 'suspended' && typeof context.resume === 'function') context.resume().catch(() => {});
    const start = context.currentTime + 0.02;
    for (const note of notes) this._note(context, note, start);
    return true;
  }

  unlock() {
    const context = this._audio();
    if (context && context.state === 'suspended' && typeof context.resume === 'function') context.resume().catch(() => {});
  }

  _note(context, { hz, at, length, gain, wave }, start) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const begin = start + at;
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(hz, begin);
    envelope.gain.setValueAtTime(SoundPlayer.SILENT, begin);
    envelope.gain.linearRampToValueAtTime(gain, begin + SoundPlayer.ATTACK_S);
    envelope.gain.exponentialRampToValueAtTime(SoundPlayer.SILENT, begin + length);
    oscillator.connect(envelope);
    envelope.connect(context.destination);
    oscillator.start(begin);
    oscillator.stop(begin + length + 0.05);
  }

  _audio() {
    if (this._context) return this._context;
    const AudioContextClass = this._win && (this._win.AudioContext || this._win.webkitAudioContext);
    if (!AudioContextClass) return null;
    try { this._context = new AudioContextClass(); } catch (_) { this._context = null; }
    return this._context;
  }
}
