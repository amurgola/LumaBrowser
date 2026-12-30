import ModelBrowserMarkup from '../model-browser/ModelBrowserMarkup.js';
import UiParts from '../templates/UiParts.js';
import ImageSearchSources from './ImageSearchSources.js';

export default class CivitaiModalMarkup {
  static ANY_TIME = 'AllTime';

  static PERIOD_OPTIONS = Object.freeze([
    { value: 'AllTime', label: 'Any time' },
    { value: 'Day', label: 'Last day' },
    { value: 'Week', label: 'Last 7 days' },
    { value: 'Month', label: 'Last 30 days' },
    { value: 'Year', label: 'Last year' },
  ]);

  static FILTERS = '<select class="ms-sort" id="civType" title="Asset type" aria-label="Asset type" res="type" res-options="typeOptions" res-onchange="res.typePicked"></select>'
    + '<select class="ms-sort" id="civBase" title="Base model" aria-label="Base model" res="base" res-options="baseOptions" res-onchange="res.refilter"></select>'
    + '<label class="ms-mlx-toggle" title="Include adult-rated models and sample images"><input type="checkbox" id="civNsfw" res="nsfw" res-onchange="res.nsfwChanged"/> Adult</label>';

  static BELOW_RESULTS = '<div class="ms-more" data-civ="more" res-display="moreShown">'
    + UiParts.button({ label: 'Load more', on: 'more', small: true, data: { act: 'more' } }) + '</div>'
    + '<details class="ms-key">'
    + '<summary>CivitAI API key <span class="ms-dim" data-civ="key-state" res="keyState"></span></summary>'
    + '<div class="ms-search-bar ms-key-row">'
    + '<input class="ms-search-in" id="civToken" type="password" res="token" placeholder="Paste an API key from civitai.com/user/account" autocomplete="off"/>'
    + UiParts.button({ label: 'Save', on: 'saveKey', small: true, data: { act: 'save-key' } })
    + UiParts.button({ label: 'Clear', on: 'clearKey', small: true, data: { act: 'clear-key' } })
    + '</div>'
    + '<div class="ms-dim ms-key-note">Only needed for early-access or login-gated downloads. The key stays on this machine and is sent to civitai.com only.</div>'
    + '</details>';

  static MARKUP = ModelBrowserMarkup.shell({
    title: 'Browse CivitAI',
    placeholder: 'Search models, or paste a CivitAI URL…',
    modalClass: 'img-civ-modal',
    boxId: 'civQuery',
    aboveBox: ImageSearchSources.TABS,
    filters: CivitaiModalMarkup.FILTERS,
    belowResults: CivitaiModalMarkup.BELOW_RESULTS,
  });

  static TEMPLATES = ModelBrowserMarkup.panes({
    empty: 'Search CivitAI on the left, or paste a model page URL, then pick a model to see its page, versions and install it.',
    loading: 'Loading model page…',
  });
}
