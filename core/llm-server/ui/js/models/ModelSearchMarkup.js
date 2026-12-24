import ModelBrowserMarkup from '../model-browser/ModelBrowserMarkup.js';

export default class ModelSearchMarkup {
  static SORT_OPTIONS = Object.freeze([
    { value: 'trending', label: 'Trending' },
    { value: 'downloads', label: 'Most downloaded' },
    { value: 'likes', label: 'Most liked' },
    { value: 'lastModified', label: 'Recently updated' },
  ]);

  static PERIOD_OPTIONS = Object.freeze([
    { value: '0', label: 'Any time' },
    { value: '7', label: 'Last 7 days' },
    { value: '30', label: 'Last 30 days' },
    { value: '90', label: 'Last 90 days' },
  ]);

  static FILTERS = '<label class="ms-mlx-toggle ms-fit-toggle" title="Hide models whose Q4 quant would not fit the GPU or RAM of this PC" '
    + 'res-attr="{ hidden: !fitOffered }"><input type="checkbox" class="ms-fit" res="fit" res-onchange="res.refilter" /> Fits this PC</label>'
    + '<select class="ms-sort ms-format" title="Kind of model to search for" aria-label="Model format" res="format" '
    + 'res-options="formatOptions" res-attr="{ hidden: !formatPickerShown }" res-onchange="res.formatPicked"></select>';

  static MARKUP = ModelBrowserMarkup.shell({
    title: 'Search models',
    placeholder: 'Search, or paste a Hugging Face address…',
    filters: ModelSearchMarkup.FILTERS,
  });

  static TEMPLATES = ModelBrowserMarkup.panes({
    empty: 'Search for a model on the left, then pick one to see its card and download a quant.',
    loading: 'Loading model card…',
  });
}
