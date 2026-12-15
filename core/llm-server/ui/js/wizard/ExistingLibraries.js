import ExistingLibraryView from '../setup/ExistingLibraryView.js';
import ImportFlow from './ImportFlow.js';
import WizardPanes from './WizardPanes.js';

export default class ExistingLibraries {
  static WORDS = { noun: 'model', withArch: false, moreText: 'Point your models folder at that library in Setup to use them all.' };

  static async fill(wizard, live, recFor) {
    const api = wizard.api();
    if (!api || !api.scanExistingLibraries) return;
    let scan;
    try { scan = await api.scanExistingLibraries(); } catch (_) { return; }
    const view = ExistingLibraryView.view(scan);
    const pane = live();
    if (!pane || !view.models.length) return;
    pane.existing = [WizardPanes.existing(view, (found) => new ImportFlow(wizard).run(found, recFor()), ExistingLibraries.WORDS)];
  }
}
