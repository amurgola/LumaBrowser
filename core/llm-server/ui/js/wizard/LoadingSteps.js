import WizardPanes from './WizardPanes.js';

export default class LoadingSteps {
  static STEP_MS = 1800;

  static start(livePane, stepMs) {
    return setInterval(() => {
      const pane = livePane();
      if (pane) WizardPanes.advanceLoading(pane);
    }, stepMs || LoadingSteps.STEP_MS);
  }
}
