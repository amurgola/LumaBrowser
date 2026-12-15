import ByteFormatter from '../format/ByteFormatter.js';
import ExistingLibraryView from '../setup/ExistingLibraryView.js';
import ImageModelBudget from '../setup/ImageModelBudget.js';
import ImageRuntimePicker from '../setup/ImageRuntimePicker.js';
import ImageSetupFlow from './ImageSetupFlow.js';
import WizardPanes from './WizardPanes.js';

export default class ImageStep {
  static STEP = 5;

  static LOADING = ['Reading your hardware', 'Choosing an image model', 'Preparing the catalog'];

  static EXISTING = { noun: 'image model', withArch: true, moreText: 'Link the rest later from the Image section.' };

  static render(w) {
    const view = w.state.image.view;
    if (view === 'progress') return ImageStep._progress(w);
    if (view === 'done') return ImageStep._done(w);
    if (view === 'error') return ImageStep._error(w);
    return ImageStep._ask(w);
  }

  static async _ask(w) {
    if (!w.imageApi()) {
      ImageStep._goChatOnly(w, 'Image generation isn’t available in this build.', '');
      return;
    }
    w.showLoading(ImageStep.LOADING);
    const { view, catalog } = await ImageStep._load(w.imageApi());
    if (!w.state || w.state.step !== ImageStep.STEP || w.state.image.view !== 'ask') return;
    w.timers.clear();
    if (!view || !catalog || catalog.length === 0) {
      ImageStep._goChatOnly(w, 'Couldn’t load the image catalog. You can set this up later from the Image tab.', 'bad');
      return;
    }
    ImageStep._offer(w, view, catalog);
  }

  static async _load(api) {
    try {
      const [runtimes, catalog] = await Promise.all([api.getRuntimesView(), api.modelCatalog()]);
      return { view: runtimes && runtimes.view, catalog: (catalog && catalog.models) || [] };
    } catch (_) { return { view: null, catalog: null }; }
  }

  static _goChatOnly(w, message, tone) {
    w.showPane(WizardPanes.error('imageUnavailable', { message, tone, actions: [ImageStep._chatAction(w, 'primary', 'Start chatting')] }));
  }

  static _chatAction(w, tone, label) {
    return WizardPanes.action('chat', label, () => w.goChat(), { tone, block: tone === 'primary' });
  }

  static _offer(w, view, catalog) {
    const runtime = ImageRuntimePicker.pick(view);
    const model = ImageModelBudget.pickImageModel(catalog, w.state.hw) || catalog[0];
    w.state.image.rec = { runtime, model };
    w.state.image.found = null;
    w.showPane(ImageStep.offerPane(runtime, model, [
      WizardPanes.action('go', 'Download & set up', () => new ImageSetupFlow(w).run(), { tone: 'primary', block: true }),
      ImageStep._chatAction(w, 'link', 'Skip · start chatting'),
    ]));
    if (runtime) ImageStep._fillExisting(w);
  }

  static offerPane(runtime, model, actions, { head = 'Add local image generation' } = {}) {
    const total = model.files
      ? Object.keys(model.files).reduce((sum, key) => sum + ((model.files[key] && model.files[key].approxBytes) || 0), 0)
      : 0;
    return WizardPanes.rec('imageOffer', {
      head,
      name: model.label || model.id,
      metaLines: WizardPanes.lines([`~${ByteFormatter.gb(total)} download · ${runtime ? (runtime.name || runtime.id) : 'No compatible runtime'}`]),
      why: model.blurb || 'Local text-to-image generation. Runs entirely on this machine.',
      warnings: ImageStep.hardwareWarnings(runtime),
      actions,
    });
  }

  static hardwareWarnings(runtime) {
    if (!runtime || !runtime.hardware || runtime.hardware.ready) return [];
    return [WizardPanes.callout('hardware', runtime.hardware.note || 'Selected runtime reports hardware not ready: it may run slowly or fail to start.', 'warn')];
  }

  static async _fillExisting(w) {
    const api = w.imageApi();
    if (!api || !api.scanExistingLibraries) return;
    let scan;
    try { scan = await api.scanExistingLibraries(); } catch (_) { return; }
    const pane = w.livePane('imageOffer');
    const view = ExistingLibraryView.view(scan);
    if (!pane || w.state.image.view !== 'ask' || !view.models.length) return;
    pane.existingAbove = [WizardPanes.existing(view, (found) => {
      w.state.image.found = found;
      new ImageSetupFlow(w).run();
    }, ImageStep.EXISTING)];
  }

  static _progress(w) {
    w.showPane(WizardPanes.progress({
      actions: [WizardPanes.action('cancel', 'Cancel', () => {
        w.state.image.canceled = true;
        try { w.imageApi().cancelModelDownload(); } catch (_) {}
        WizardPanes.busyAction(w.livePane('progress'), 'cancel', 'Canceling…');
      }, { cls: 'wz-cancel' })],
    }));
  }

  static _done(w) {
    w.showPane(ImageStep.donePane(w.state.image.rec, w.state.image.found, { actions: [ImageStep._chatAction(w, 'primary', 'Start chatting')] }));
  }

  static donePane(rec, found, { lines = [], actions = [] } = {}) {
    const model = rec && rec.model;
    const name = (found && found.name) || (model && (model.label || model.id)) || 'Image model';
    return WizardPanes.done('imageDone', {
      title: 'Image generation ready',
      text: name + (found ? ' is linked and the image server is running. No download needed.' : ' is downloaded and the image server is running.'),
      lines,
      actions,
    });
  }

  static _error(w) {
    w.showPane(WizardPanes.error('imageError', {
      message: w.state.image.error || 'Image setup failed.',
      actions: [
        WizardPanes.action('retry', 'Try again', () => {
          Object.assign(w.state.image, { view: 'ask', error: null, canceled: false });
          w.render();
        }, { tone: 'primary', block: true }),
        ImageStep._chatAction(w, 'link', 'Skip · start chatting'),
      ],
    }));
  }
}
