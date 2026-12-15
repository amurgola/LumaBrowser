import UiParts from '../templates/UiParts.js';

export default class ModelSearchMarkup {
  static SORT_OPTIONS = Object.freeze([
    { value: 'trending', label: 'Trending' },
    { value: 'downloads', label: 'Most downloaded' },
    { value: 'likes', label: 'Most liked' },
    { value: 'lastModified', label: 'Recently updated' },
  ]);

  static MARKUP = '<div class="luma-modal ms-modal">'
    + '<div class="ms-head">'
    + '<div class="ms-title luma-modal-title">Search models <span class="ms-sub" res="subtitle"></span></div>'
    + '<button class="luma-icon-btn luma-icon-btn--sq ms-x" title="Close" aria-label="Close" res-onclick="res.close">✕</button>'
    + '</div>'
    + '<div class="ms-body">'
    + '<div class="ms-left">'
    + '<div class="ms-search-bar">'
    + '<input class="ms-search-in" type="text" placeholder="Search, or paste a Hugging Face address…" autocomplete="off" spellcheck="false" '
    + 'res="query" res-oninput="res.queryTyped" />'
    + '<select class="ms-sort" title="Order results by" res="sort" res-options="sortOptions" res-onchange="res.refilter"></select>'
    + '</div>'
    + '<div class="ms-search-bar ms-toggles">'
    + '<label class="ms-mlx-toggle ms-fit-toggle" title="Hide models whose Q4 quant would not fit the GPU or RAM of this PC" '
    + 'res-attr="{ hidden: !fitOffered }"><input type="checkbox" class="ms-fit" res="fit" res-onchange="res.refilter" /> Fits this PC</label>'
    + '<select class="ms-sort ms-format" title="Kind of model to search for" aria-label="Model format" res="format" '
    + 'res-options="formatOptions" res-attr="{ hidden: !formatPickerShown }" res-onchange="res.formatPicked"></select>'
    + '</div>'
    + '<div class="ms-status"><span res="statusText"></span><span class="ms-bad" res-display="statusError" res="statusError"></span>'
    + '<span class="ms-hidden" res-display="hiddenText" res="hiddenText" res-attr="{ title: hiddenTitle || null }"></span></div>'
    + '<div class="ms-results" res="rows" res-use="msRow" res-container></div>'
    + '</div>'
    + '<div class="ms-right" res="pane" res-use="msPane" res-use-by="kind" res-container></div>'
    + '</div></div>';

  static ROW = '<button type="button" class="ms-row" res-style="item.selected ? \'sel\' : \'\'" '
    + 'res-attr="{ \'data-repo\': item.repoId }" res-onclick="res.pickRow" res-onmouseover="res.hoverRow">'
    + '<div class="ms-row-id"><span res-prop="repoId"></span><span res-prop="gatedMarks" res-use="msGated" res-container></span></div>'
    + '<div class="ms-row-facts" res-display="item.facts"><span class="ms-badge" res-display="item.fitBadge" '
    + 'res-style="item.fitBadge" res-attr="{ title: item.fitTitle }"></span><span res-prop="facts"></span></div>'
    + '<div class="ms-row-stats"><span res-prop="downloads"></span><span res-prop="likes"></span></div>'
    + '</button>';

  static PANE = '<div class="ms-detail"><div class="ms-detail-head">'
    + '<div class="ms-detail-id"><span res-prop="repoId"></span> <button class="ms-open-hf" title="Open its Hugging Face page in a tab" '
    + 'res-attr="{ \'data-href\': item.hfUrl }" data-in-tab res-onclick="res.openRepoPage">↗</button></div>'
    + '<div class="ms-facts" res-display="item.facts.length" res-prop="facts" res-use="msFact" res-container></div></div>'
    + '<div class="ms-quants"><div class="luma-section-label ms-quants-title" res-prop="quantsTitle"></div>'
    + '<div class="ms-quant-pick"><span class="ml-contents" res-prop="quantPickers" res-use="msQuantPicker" res-container></span>'
    + '<span class="ml-contents" res-prop="notes" res-use="msNote" res-container></span></div></div>'
    + '<div class="ms-dl" res-prop="bars" res-use="msBar" res-container></div>'
    + '<div class="ms-card"><div class="luma-section-label ms-card-title">Model card</div>'
    + '<div class="ms-card-md" res-prop="cardHtml" res-html res-onclick="res.cardClick"></div></div></div>';

  static QUANT_PICKER = '<span class="ml-contents"><select class="ms-quant-select" res-prop="value" res-options="options" '
    + 'res-onchange="res.pickQuant"></select>'
    + '<span class="ms-quant-badge" res-attr="{ hidden: !item.fitBadge }"><span class="ms-badge" res-style="item.fitBadge"></span>'
    + '<span class="ms-quant-fitlabel" res-prop="fitLabel"></span></span></span>';

  static BAR = '<div><div class="ms-dl-row">'
    + '<div class="ms-dl-info"><b res-prop="quant"></b><span res-prop="sizeText"></span> <span class="ms-dim" res-prop="file"></span></div>'
    + '<button class="luma-btn primary ms-dl-go" type="button" res-prop="goLabel" res-attr="{ disabled: item.goDisabled }" res-onclick="res.download"></button>'
    + '</div>'
    + '<div class="ms-dl-prog" res-attr="{ hidden: !item.running }">'
    + UiParts.progress('item.percent', { indeterminateExpr: 'item.indeterminate', cls: 'ms-dl-bar' })
    + '<div class="ms-dl-sub" res-prop="subText"></div>'
    + '<button class="luma-btn luma-btn--sm ms-dl-cancel" type="button" res-prop="cancelLabel" res-attr="{ disabled: item.cancelDisabled }" '
    + 'res-onclick="res.cancelDownload"></button></div>'
    + '<div class="ms-dl-msg" res-prop="messages" res-use="msMessage" res-container></div></div>';

  static TEMPLATES = {
    msRow: ModelSearchMarkup.ROW,
    msGated: '<span> <span class="ms-gated">gated</span></span>',
    msPane: '<div class="ms-detail ms-empty-detail">Search for a model on the left, then pick one to see its card and download a quant.</div>',
    'msPane:loading': '<div class="ms-detail"><div class="ms-loading">Loading model card…</div></div>',
    'msPane:error': '<div class="ms-detail"><div class="ms-bad" res-prop="text"></div></div>',
    'msPane:ready': ModelSearchMarkup.PANE,
    msFact: '<span class="luma-chip ms-fact" res-prop="text"></span>',
    msQuantPicker: ModelSearchMarkup.QUANT_PICKER,
    msNote: '<div class="ms-dim" res-prop="text"></div>',
    msBar: ModelSearchMarkup.BAR,
    msMessage: '<span class="ml-contents"><span res-style="item.tone" res-prop="text"></span>'
      + '<span class="ml-contents" res-prop="shows" res-use="msShow" res-container></span></span>',
    msShow: '<span> <button class="luma-btn luma-btn--sm ms-dl-show" type="button" res-onclick="res.showModel">Show in Models</button></span>',
  };
}
