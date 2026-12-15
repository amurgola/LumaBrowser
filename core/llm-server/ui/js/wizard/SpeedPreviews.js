import SpeedSimulator from '../setup/SpeedSimulator.js';

export default class SpeedPreviews {
  static SELECTOR = '.wz-speed-text[data-speed]';

  constructor(addTimer) {
    this._addTimer = addTimer;
    this._typing = new WeakSet();
  }

  reset() {
    this._typing = new WeakSet();
  }

  startIn(root) {
    for (const box of root ? root.querySelectorAll(SpeedPreviews.SELECTOR) : []) {
      if (this._typing.has(box)) continue;
      this._typing.add(box);
      this._addTimer(SpeedSimulator.start(box, Number(box.getAttribute('data-speed'))));
    }
  }
}
