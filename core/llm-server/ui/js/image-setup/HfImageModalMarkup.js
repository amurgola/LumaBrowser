import ModelBrowserMarkup from '../model-browser/ModelBrowserMarkup.js';
import ModelSearchMarkup from '../models/ModelSearchMarkup.js';
import ImageSearchSources from './ImageSearchSources.js';

export default class HfImageModalMarkup {
  static TITLE = 'Search Hugging Face';

  static SORT_OPTIONS = ModelSearchMarkup.SORT_OPTIONS;

  static PERIOD_OPTIONS = ModelSearchMarkup.PERIOD_OPTIONS;

  static KIND_OPTIONS = Object.freeze([
    { value: 'generate', label: 'Image generation' },
    { value: 'edit', label: 'Image editing' },
  ]);

  static FILTERS = '<select class="ms-sort" id="hfImgKind" title="Kind of model" aria-label="Kind of model" res="kind" res-options="kindOptions" res-onchange="res.refilter"></select>'
    + '<label class="ms-mlx-toggle" title="Hide repos that nothing can be installed from here"><input type="checkbox" id="hfImgInstallable" res="installable" res-onchange="res.refilter"/> Installs here</label>';

  static MARKUP = ModelBrowserMarkup.shell({
    title: HfImageModalMarkup.TITLE,
    placeholder: 'Search image models, or paste a Hugging Face address…',
    modalClass: 'img-hf-modal',
    boxId: 'hfImgQuery',
    aboveBox: ImageSearchSources.TABS,
    filters: HfImageModalMarkup.FILTERS,
  });

  static TEMPLATES = ModelBrowserMarkup.panes({
    empty: 'Search Hugging Face on the left, or paste a repo address, then pick a repo to see its files and install one.',
    loading: 'Loading the repo…',
  });
}
