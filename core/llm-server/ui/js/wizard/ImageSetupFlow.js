import ImageSetup from '../setup/ImageSetup.js';
import WizardPanes from './WizardPanes.js';

export default class ImageSetupFlow {
  constructor(wizard) {
    this._wizard = wizard;
  }

  async run() {
    const w = this._wizard;
    const image = w.state.image;
    const rec = image.rec;
    if (!rec || !rec.runtime || (!rec.model && !image.found)) {
      Object.assign(image, { error: 'No image runtime or model resolved for this host.', view: 'error' });
      w.render();
      return;
    }
    Object.assign(image, { busy: true, canceled: false, view: 'progress' });
    w.setBackLocked(true);
    w.setCloseDisabled(true);
    w.render();
    const result = await ImageSetup.run(w.imageApi(), {
      runtime: rec.runtime,
      model: rec.model,
      found: image.found,
      isCanceled: () => image.canceled,
      ...WizardPanes.progressHooks(() => w.livePane('progress')),
    });
    image.busy = false;
    w.setCloseDisabled(false);
    if (!result.ok) {
      image.error = result.canceled ? 'Image setup canceled. You can re-open this wizard to resume.' : (result.message || 'Image setup failed');
      image.view = 'error';
    } else {
      image.view = 'done';
    }
    w.render();
  }
}
