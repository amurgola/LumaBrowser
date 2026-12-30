import FaviconTemplates from '../../../../ui/shell/favicons/FaviconTemplates.js';

export default class OverlayMenuTemplates {
  static PICK = 'res-onmousedown="res.press" res-oncontextmenu="res.context" res-onmousemove="res.hover"';

  static TIP = 'res-onmouseenter="res.tip" res-onmouseleave="res.tipEnd"';

  static ICON = `${FaviconTemplates.ICON}<span class="bd-slot" res-display="svg" res-prop="svg" res-html></span>`;

  static ROW_ATTRS = 'res-attr="{ \'data-bd-action\': action, \'data-bd-index\': index, \'aria-description\': title || null, disabled: disabled === true }"';

  static ROW_STYLE = 'res-style="cls + (active ? \' bd-active\' : \'\')"';

  static TAIL = '<span class="bd-menu-hint" res-display="hint" res-prop="hint"></span>'
    + '<span class="bd-menu-check" res-display="checkLabel" res-prop="checkLabel"></span>';

  static ITEM = `<button ${OverlayMenuTemplates.PICK} ${OverlayMenuTemplates.TIP} ${OverlayMenuTemplates.ROW_STYLE} ${OverlayMenuTemplates.ROW_ATTRS}>`
    + `${OverlayMenuTemplates.ICON}<span class="bd-menu-label" res-prop="label"></span>${OverlayMenuTemplates.TAIL}</button>`;

  static TWO_LINE = `<button ${OverlayMenuTemplates.PICK} ${OverlayMenuTemplates.TIP} ${OverlayMenuTemplates.ROW_STYLE} ${OverlayMenuTemplates.ROW_ATTRS}>`
    + `${OverlayMenuTemplates.ICON}<span class="bd-menu-text"><span class="bd-menu-label" res-prop="label"></span>`
    + `<span class="bd-menu-sub" res-prop="sub"></span></span>${OverlayMenuTemplates.TAIL}</button>`;

  static SEPARATOR = '<div class="bd-menu-sep"></div>';

  static HEADING = '<div class="bd-menu-heading" res-prop="label"></div>';

  static FIT = 'res-attr="{ style: maxHeight ? \'max-height:\' + maxHeight + \'px\' : null }"';

  static MENU = `<div class="bd-context-menu" ${OverlayMenuTemplates.FIT} res-prop="rows" res-use="menuRow" res-use-by="kind"></div>`;

  static FOLDER_ROW = `<button class="bookmark-item" ${OverlayMenuTemplates.PICK} ${OverlayMenuTemplates.TIP} res-style="active ? 'bd-active' : ''" `
    + 'res-attr="{ \'data-bd-action\': action, \'data-bd-index\': index, \'aria-description\': title || null }">'
    + `<span class="bd-slot" res-display="folder">${FaviconTemplates.FOLDER_ICON}</span>`
    + `<span class="bd-slot" res-display="!folder">${FaviconTemplates.ICON}</span>`
    + '<span class="bookmark-label" res-prop="label"></span></button>';

  static FOLDER = `<div class="bd-folder-menu" ${OverlayMenuTemplates.FIT} res-prop="rows" res-use="folderRow" res-empty="folderEmpty"></div>`;

  static FOLDER_EMPTY = '<div class="bd-folder-menu-empty">Empty folder</div>';

  static SEARCH_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>';

  static GLOBE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>';

  static SUGGESTION_OPEN = `<div class="url-suggestion" ${OverlayMenuTemplates.PICK} res-style="active ? 'bd-active' : ''" `
    + 'res-attr="{ \'data-bd-action\': action, \'data-bd-index\': index }">';

  static SUGGESTION_PAGE = `${OverlayMenuTemplates.SUGGESTION_OPEN}<span class="bd-suggest-icon">${FaviconTemplates.ICON}</span>`
    + '<span class="bd-suggest-main"><span class="bd-suggest-title" res-prop="title"></span><span class="bd-suggest-url" res-prop="url"></span></span>'
    + '<span class="bd-suggest-tag" res-display="tag" res-prop="tag"></span></div>';

  static SUGGESTION_NAVIGATE = `${OverlayMenuTemplates.SUGGESTION_OPEN}<span class="bd-suggest-icon">${OverlayMenuTemplates.GLOBE_SVG}</span>`
    + '<span class="bd-suggest-main"><span class="bd-suggest-title" res-prop="url"></span><span class="bd-suggest-url">Go to address</span></span></div>';

  static SUGGESTION_SEARCH = `${OverlayMenuTemplates.SUGGESTION_OPEN}<span class="bd-suggest-icon">${OverlayMenuTemplates.SEARCH_SVG}</span>`
    + '<span class="bd-suggest-main"><span class="bd-suggest-title">Search <span res-prop="engine"></span> for “'
    + '<span class="bd-suggest-search" res-prop="query"></span>”</span></span></div>';

  static SUGGESTIONS = '<div class="url-suggestions" res-prop="rows" res-use="suggestion" res-use-by="kind"></div>';

  static TEMPLATES = {
    'surface:menu': OverlayMenuTemplates.MENU,
    menuRow: OverlayMenuTemplates.ITEM,
    'menuRow:twoLine': OverlayMenuTemplates.TWO_LINE,
    'menuRow:sep': OverlayMenuTemplates.SEPARATOR,
    'menuRow:heading': OverlayMenuTemplates.HEADING,
    'surface:folder': OverlayMenuTemplates.FOLDER,
    folderRow: OverlayMenuTemplates.FOLDER_ROW,
    folderEmpty: OverlayMenuTemplates.FOLDER_EMPTY,
    'surface:suggestions': OverlayMenuTemplates.SUGGESTIONS,
    suggestion: OverlayMenuTemplates.SUGGESTION_PAGE,
    'suggestion:navigate': OverlayMenuTemplates.SUGGESTION_NAVIGATE,
    'suggestion:search': OverlayMenuTemplates.SUGGESTION_SEARCH,
  };
}
