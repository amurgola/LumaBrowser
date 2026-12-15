import LlmSetup from '../setup/LlmSetup.js';
import PausedView from './PausedView.js';
import WizardPanes from './WizardPanes.js';

export default class LlmSetupFlow {
  constructor(wizard) {
    this._wizard = wizard;
    this._canceled = false;
  }

  async run() {
    const w = this._wizard;
    const pasted = LlmSetupFlow._pastedUrl(w);
    if (pasted !== null) w.state.advanced = pasted;
    w.state.busy = true;
    w.setBackLocked(true);
    w.setCloseDisabled(true);
    this._showProgress();
    const result = await LlmSetup.run(w.api(), {
      rec: w.state.rec,
      override: w.state.override,
      advanced: w.state.advanced,
      isCanceled: () => this._canceled,
      ...WizardPanes.progressHooks(() => w.livePane('progress')),
    });
    if (result.paused) { PausedView.show(w, () => this.run()); return; }
    if (!result.ok) {
      this._fail(result.canceled
        ? 'Setup canceled. Your progress is saved: run Guided setup again to resume.'
        : (result.message || 'Setup failed'));
      return;
    }
    await this._done();
  }

  static _pastedUrl(w) {
    const pane = w.livePane('recommend');
    return pane && pane.advanced[0] ? pane.advanced[0].value.trim() : null;
  }

  _showProgress() {
    const w = this._wizard;
    const live = () => w.livePane('progress');
    this._canceled = false;
    w.showPane(WizardPanes.progress({
      actions: [
        WizardPanes.action('pause', 'Pause', () => {
          WizardPanes.busyAction(live(), 'pause', 'Pausing…');
          try { w.api().pauseModelDownload(); } catch (_) {}
        }, { cls: 'wz-pause' }),
        WizardPanes.action('cancel', 'Cancel', () => {
          this._canceled = true;
          try { w.api().cancelModelDownload(); } catch (_) {}
          WizardPanes.busyAction(live(), 'cancel', 'Canceling…');
          WizardPanes.busyAction(live(), 'pause', 'Pause');
        }, { cls: 'wz-cancel' }),
      ],
    }));
  }

  _fail(message) {
    const w = this._wizard;
    w.showPane(WizardPanes.error('setupError', {
      message,
      actions: [WizardPanes.action('back', 'Back to recommendation', () => {
        w.state.busy = false;
        w.setCloseDisabled(false);
        w.render();
      }, { tone: 'primary', block: true })],
    }));
  }

  async _done() {
    const w = this._wizard;
    try { await w.api().setUiMode('chat'); } catch (_) {}
    w.state.llmDone = true;
    w.state.busy = false;
    w.setCloseDisabled(false);
    const label = w.state.override ? w.state.override.label : w.state.rec.label;
    w.showPane(WizardPanes.done('llmDone', {
      title: 'Local AI is ready',
      text: `${label} is downloaded and running. Want to add local image generation while you’re here?`,
      actions: [
        WizardPanes.action('image', 'Continue to image generation', () => { w.state.step = 5; w.render(); }, { tone: 'primary', block: true }),
        WizardPanes.action('chat', 'Skip · start chatting', () => w.goChat(), { tone: 'link' }),
      ],
    }));
  }
}
