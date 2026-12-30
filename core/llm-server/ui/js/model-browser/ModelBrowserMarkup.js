import HtmlEscaper from '../format/HtmlEscaper.js';
import UiParts from '../templates/UiParts.js';

export default class ModelBrowserMarkup {
  static MINIMIZE_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 12h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>';

  static shell({ title, placeholder, modalClass = '', boxId = '', aboveBox = '', filters = '', belowResults = '' }) {
    const name = HtmlEscaper.escape(title);
    return `<div class="luma-modal ms-modal${modalClass ? ` ${modalClass}` : ''}" role="dialog" aria-label="${name}">`
      + '<div class="ms-head">'
      + `<div class="ms-title luma-modal-title">${name} <span class="ms-sub" res="subtitle"></span></div>`
      + '<div class="ms-head-actions">'
      + UiParts.iconButton({ iconHtml: ModelBrowserMarkup.MINIMIZE_ICON, name: 'Minimize to the bottom bar', on: 'minimize', cls: 'ms-min', attrs: 'hidden: !minimizable' })
      + '<button class="luma-icon-btn luma-icon-btn--sq ms-x" title="Close" aria-label="Close" res-onclick="res.close">✕</button>'
      + '</div></div>'
      + '<div class="ms-body">'
      + '<div class="ms-left">'
      + aboveBox
      + '<div class="ms-search-bar">'
      + `<input class="ms-search-in"${boxId ? ` id="${HtmlEscaper.escape(boxId)}"` : ''} type="text" placeholder="${HtmlEscaper.escape(placeholder)}" `
      + 'autocomplete="off" spellcheck="false" res="query" res-oninput="res.queryTyped" res-onkeydown="res.queryKey" />'
      + '</div>'
      + '<div class="ms-search-bar ms-toggles">'
      + '<select class="ms-sort ms-order" title="Order results by" aria-label="Order results by" res="sort" res-options="sortOptions" res-onchange="res.refilter"></select>'
      + '<select class="ms-sort ms-days" title="How far back to look" aria-label="How far back to look" res="period" '
      + 'res-options="periodOptions" res-onchange="res.refilter"></select>'
      + '</div>'
      + (filters ? `<div class="ms-search-bar ms-toggles ms-own-filters">${filters}</div>` : '')
      + '<div class="ms-status"><span res="statusText"></span>'
      + '<span class="ms-hidden" res-display="hiddenText" res="hiddenText" res-attr="{ title: hiddenTitle || null }"></span></div>'
      + '<div class="ms-status ms-error img-modal-err" res="error" res-style="error ? \'bad\' : \'\'"></div>'
      + '<div class="ms-results" res="rows" res-use="browserRow" res-container></div>'
      + belowResults
      + '</div>'
      + '<div class="ms-right" res="pane" res-use="browserPane" res-use-by="kind" res-container></div>'
      + '</div></div>';
  }

  static ROW = '<button type="button" class="ms-row" '
    + 'res-style="(item.selected ? \'sel \' : \'\') + (item.installed ? \'is-installed \' : \'\') + (item.thumbed ? \'has-thumb\' : \'\')" '
    + 'res-attr="{ \'data-item\': item.itemId }" res-onclick="res.pickRow" res-onmouseover="res.hoverRow">'
    + '<img class="ms-thumb" alt="" loading="lazy" res-display="item.thumbUrl" res-attr="{ src: item.thumbUrl || null }"/>'
    + '<div class="ms-thumb ms-thumb--empty" res-display="item.thumbed && !item.thumbUrl"></div>'
    + '<div class="ms-row-main">'
    + '<div class="ms-row-id"><span res-prop="name"></span><span res-prop="marks" res-use="browserMark" res-container></span></div>'
    + '<div class="ms-row-facts" res-display="item.facts || item.dotShown"><span class="ms-badge" res-display="item.dotShown" '
    + 'res-style="item.dotTone" res-attr="{ title: item.dotTitle || null }"></span><span res-prop="facts"></span></div>'
    + '<div class="ms-row-stats"><span res-prop="downloads"></span><span res-prop="likes"></span></div>'
    + '</div></button>';

  static PANE = '<div class="ms-detail"><div class="ms-detail-head">'
    + '<div class="ms-detail-id"><span res-prop="name"></span> <button class="ms-open-hf" '
    + 'res-attr="{ title: item.pageTitle, \'aria-label\': item.pageTitle, \'data-href\': item.pageUrl }" res-onclick="res.openPage">↗</button></div>'
    + '<div class="ms-facts" res-display="item.facts.length" res-prop="facts" res-use="browserFact" res-container></div></div>'
    + '<div res-prop="sampleStrips" res-use="browserSamples" res-container></div>'
    + '<div class="ms-quants" res-display="item.pickers.length || item.notes.length">'
    + '<div class="luma-section-label ms-quants-title" res-display="item.pickTitle" res-prop="pickTitle"></div>'
    + '<div class="ms-quant-pick"><span class="ml-contents" res-prop="pickers" res-use="browserPicker" res-use-by="kind" res-container></span>'
    + '<span class="ml-contents" res-prop="notes" res-use="browserNote" res-container></span></div></div>'
    + '<div class="ms-dl" res-prop="bars" res-use="browserBar" res-container></div>'
    + '<div res-prop="lines" res-use="browserLine" res-container></div>'
    + '<div class="ms-card"><div class="luma-section-label ms-card-title" res-prop="cardTitle"></div>'
    + '<div class="ms-card-md" res-prop="cardHtml" res-html res-onclick="res.cardClick"></div></div></div>';

  static PICK_VERDICT = '<span class="ms-quant-badge" res-attr="{ hidden: !item.fitBadge }"><span class="ms-badge" res-style="item.fitBadge"></span>'
    + '<span class="ms-quant-fitlabel" res-prop="fitLabel"></span></span>';

  static PICKER = '<span class="ml-contents"><select class="ms-quant-select" res-prop="value" res-options="options" '
    + 'res-onchange="res.pickVariant"></select>' + ModelBrowserMarkup.PICK_VERDICT + '</span>';

  static PICKER_SINGLE = '<span class="ml-contents">' + ModelBrowserMarkup.PICK_VERDICT + '</span>';

  static BAR = '<div><div class="ms-dl-row">'
    + '<div class="ms-dl-info"><b res-prop="name"></b><span res-prop="sizeText"></span> <span class="ms-dim" res-prop="detail"></span></div>'
    + UiParts.button({ labelProp: 'goLabel', on: 'download', tone: 'primary', cls: 'ms-dl-go', attrs: 'disabled: item.goDisabled' })
    + '</div>'
    + '<div class="ms-dl-prog" res-attr="{ hidden: !item.running }">'
    + UiParts.progress('item.percent', { indeterminateExpr: 'item.indeterminate', cls: 'ms-dl-bar' })
    + '<div class="ms-dl-sub" res-prop="subText"></div>'
    + UiParts.button({ labelProp: 'cancelLabel', on: 'cancelDownload', small: true, cls: 'ms-dl-cancel', attrs: 'disabled: item.cancelDisabled' })
    + '</div>'
    + '<div class="ms-dl-msg" res-prop="messages" res-use="browserMessage" res-container></div>'
    + '<div class="ms-dim ms-civ-line ms-dl-note" res-display="item.note" res-prop="note"></div></div>';

  static TEMPLATES = {
    browserRow: ModelBrowserMarkup.ROW,
    browserMark: '<span> <span res-style="item.look" res-prop="text" res-attr="{ title: item.title || null }"></span></span>',
    'browserPane:error': '<div class="ms-detail"><div class="ms-bad" res-prop="text"></div></div>',
    'browserPane:ready': ModelBrowserMarkup.PANE,
    browserFact: '<span class="luma-chip ms-fact" res-prop="text"></span>',
    browserSamples: '<div><div class="ms-samples" res-prop="images" res-use="browserSample" res-container></div></div>',
    browserSample: '<img class="ms-sample" alt="" loading="lazy" res-attr="{ src: item.url }"/>',
    browserPicker: ModelBrowserMarkup.PICKER,
    'browserPicker:single': ModelBrowserMarkup.PICKER_SINGLE,
    browserNote: '<div class="ms-dim" res-prop="text"></div>',
    browserBar: ModelBrowserMarkup.BAR,
    browserMessage: '<span class="ml-contents"><span res-style="item.tone" res-prop="text"></span>'
      + '<span class="ml-contents" res-prop="shows" res-use="browserShow" res-container></span></span>',
    browserShow: '<span> ' + UiParts.button({ label: 'Show in Models', on: 'showModel', small: true, cls: 'ms-dl-show' }) + '</span>',
    browserLine: '<div class="ms-dim ms-civ-line" res-prop="text"></div>',
  };

  static panes({ empty, loading }) {
    return {
      browserPane: `<div class="ms-detail ms-empty-detail">${HtmlEscaper.escape(empty)}</div>`,
      'browserPane:loading': `<div class="ms-detail"><div class="ms-loading">${HtmlEscaper.escape(loading)}</div></div>`,
    };
  }

  static mark(key, text, look, title = null) {
    return { key, text, look, title };
  }

  static installedMark() {
    return ModelBrowserMarkup.mark('installed', 'Downloaded', 'ms-installed');
  }
}
