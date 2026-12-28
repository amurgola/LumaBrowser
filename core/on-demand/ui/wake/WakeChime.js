import IdleCue from '../../../llm-server/ui/js/voice/IdleCue.js';

export default class WakeChime {
  static HEARD = [660, 880];
  static OVER = [660, 494];
  static GAP_S = 0.13;

  constructor(scheduler) {
    this._scheduler = scheduler;
  }

  heard() {
    this._play(WakeChime.HEARD);
  }

  over() {
    this._play(WakeChime.OVER);
  }

  _play(notes) {
    try {
      const ctx = this._scheduler.ensureContext();
      const t0 = ctx.currentTime + 0.02;
      notes.forEach((frequency, i) => IdleCue.note(ctx, frequency, t0 + i * WakeChime.GAP_S));
    } catch (_) {}
  }
}
