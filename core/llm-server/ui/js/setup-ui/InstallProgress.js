import ByteFormatter from '../format/ByteFormatter.js';

export default class InstallProgress {
  static IDLE = Object.freeze({ active: false, phase: 'Idle', bytes: '', percent: 0, indeterminate: false });

  static next(current, update) {
    const state = { ...(current || InstallProgress.IDLE) };
    if (update.hide) return { ...state, active: false };
    state.active = true;
    if (update.phase) state.phase = update.phase;
    if (update.indeterminate) return { ...state, indeterminate: true, bytes: '' };
    state.indeterminate = false;
    if (update.total > 0) {
      state.percent = Math.min(100, (update.received / update.total) * 100);
      state.bytes = `${ByteFormatter.bytes(update.received)} / ${ByteFormatter.bytes(update.total)}`;
    } else {
      state.percent = 0;
      state.bytes = update.received ? ByteFormatter.bytes(update.received) : '';
    }
    return state;
  }
}
