import HardwareText from '../../../../llm-server/ui/js/setup/HardwareText.js';
import AutoQuestionViews from '../../../../llm-server/ui/js/wizard/AutoQuestionViews.js';

export default class AutoQuestionPanes {
  static HARDWARE_CHANNEL = 'core.llmServer.getWizardHardware';

  constructor(wizard, step) {
    this._w = wizard;
    this._step = step;
  }

  image() {
    const A = this._w.state.auto;
    this._fillHardwareLine();
    return AutoQuestionViews.imagePane(A.wantImage, (want) => {
      A.wantImage = want;
      this._next(this._w.musicOffered() ? 'question-music' : 'plan');
    }, { title: '', note: A.hw ? HardwareText.hardwareLine(A.hw) : '' });
  }

  music() {
    const A = this._w.state.auto;
    return AutoQuestionViews.musicPane(A.wantMusic, (want) => {
      A.wantMusic = want;
      this._next('plan');
    }, { title: '' });
  }

  _next(view) {
    const A = this._w.state.auto;
    A.view = view;
    A.plan = null;
    this._step.render();
  }

  _fillHardwareLine() {
    Promise.resolve(window.ipcBridge.invoke(AutoQuestionPanes.HARDWARE_CHANNEL)).then((r) => {
      if (!r || !r.success || this._w.currentStepId() !== 'auto') return;
      this._w.state.auto.hw = r.hardware;
      const pane = this._step.livePane('autoImage');
      if (pane) pane.note = HardwareText.hardwareLine(r.hardware);
    }).catch(() => {});
  }
}
