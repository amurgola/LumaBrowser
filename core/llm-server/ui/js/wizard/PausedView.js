import WizardPanes from './WizardPanes.js';

export default class PausedView {
  static TEXT = 'Everything downloaded so far is saved. Resume now, or close this and run Guided setup again later: it '
    + 'picks up from the same place.';

  static show(wizard, resume) {
    wizard.state.busy = false;
    wizard.setCloseDisabled(false);
    wizard.showPane({
      ...WizardPanes.progress({
        phase: 'Download paused',
        bar: false,
        sub: PausedView.TEXT,
        actions: [WizardPanes.action('resume', 'Resume download', () => resume(), { tone: 'primary', cls: 'wz-resume' })],
      }),
      key: 'paused',
    });
  }
}
