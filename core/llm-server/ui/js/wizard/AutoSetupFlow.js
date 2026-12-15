import AutoSetup from '../setup/AutoSetup.js';
import AutoPlanView from './AutoPlanView.js';
import AutoQuestionViews from './AutoQuestionViews.js';
import AutoResultViews from './AutoResultViews.js';
import PausedView from './PausedView.js';
import WizardPanes from './WizardPanes.js';

export default class AutoSetupFlow {
  static STAGES = ['Automatic setup', 'Your plan', 'Installing'];

  constructor(wizard) {
    this._wizard = wizard;
  }

  static stageIndex(view) {
    if (view === 'plan') return 1;
    if (view === 'progress' || view === 'done' || view === 'error') return 2;
    return 0;
  }

  render() {
    const w = this._wizard;
    const A = w.state.auto;
    w.paintStages(AutoSetupFlow.STAGES, AutoSetupFlow.stageIndex(A.view));
    this._paintFoot(A);
    if (A.view === 'question-music') return AutoQuestionViews.music(w);
    if (A.view === 'plan') return AutoPlanView.render(w);
    if (A.view === 'progress') return AutoResultViews.progress(w);
    if (A.view === 'done') return AutoResultViews.done(w);
    if (A.view === 'error') return AutoResultViews.error(w);
    return AutoQuestionViews.image(w);
  }

  _paintFoot(A) {
    const w = this._wizard;
    if (A.view === 'question') {
      w.paintAutoFoot(!A.busy, () => { w.state.mode = null; w.render(); });
    } else if (A.view === 'question-music') {
      w.paintAutoFoot(!A.busy, () => { A.view = 'question'; w.render(); });
    } else if (A.view === 'plan') {
      w.paintAutoFoot(!A.busy, () => { A.view = w.musicOffered() ? 'question-music' : 'question'; w.render(); });
    } else {
      w.paintAutoFoot(false, null);
    }
  }

  async run() {
    const w = this._wizard;
    const A = w.state.auto;
    if (!A.plan) return;
    Object.assign(A, { busy: true, canceled: false, view: 'progress' });
    w.setCloseDisabled(true);
    w.render();
    const result = await AutoSetup.run(this._apis(), {
      plan: A.plan,
      isCanceled: () => A.canceled,
      ...WizardPanes.progressHooks(() => w.livePane('progress')),
    });
    A.busy = false;
    w.setCloseDisabled(false);
    if (result.paused) { PausedView.show(w, () => this.run()); return; }
    if (!result.ok) { this._failed(A, result); return; }
    await this._done(A, result);
  }

  _apis() {
    const w = this._wizard;
    const root = w.root();
    return { llm: w.api(), image: w.imageApi(), music: root && root.music, placement: root && root.placement, system: w.api() };
  }

  _failed(A, result) {
    A.sysdeps = result.sysdeps || null;
    A.error = result.canceled
      ? 'Setup canceled. Your download progress is saved; run Guided setup again to resume.'
      : (result.message || 'Automatic setup failed');
    A.view = 'error';
    this._wizard.render();
  }

  async _done(A, result) {
    const w = this._wizard;
    A.sysdeps = null;
    try { await w.api().setUiMode('chat'); } catch (_) {}
    A.modelName = (result.file || '').replace(/\.[^.]+$/, '') || 'local-model';
    A.imageDone = !!(result.image && result.image.ok);
    A.imageError = result.image && !result.image.ok ? (result.image.message || null) : null;
    A.musicDone = !!(result.music && result.music.ok);
    A.musicError = result.music && !result.music.ok ? (result.music.message || null) : null;
    A.view = 'done';
    w.render();
  }
}
