import HtmlEscaper from '../../format/HtmlEscaper.js';
import ResonantView from '../../resonant/ResonantView.js';
import FitTestBlock from './FitTestBlock.js';
import UiParts from '../../templates/UiParts.js';

export default class FitTestView {
  static SLOT_SELECTOR = '.model-fittest[data-fit-path]';

  static MARKUP = '<button data-fit-test res-display="runShown" res-onclick="res.start" res="runLabel" '
    + 'res-attr="{ class: runClass, disabled: runBlocked, title: runTitle, \'data-fit-path\': path }"></button>'
    + '<div class="fit-progress" res-display="running">'
    + UiParts.button({ label: 'Cancel', on: 'cancel', tone: 'danger', small: true, data: { 'fit-cancel': '' } })
    + '<div class="luma-progress"><div class="luma-progress-fill" res-attr="{ style: \'width:\' + percent + \'%\' }"></div></div>'
    + '<span res="progressText"></span></div>'
    + '<div class="fit-notes" res="notes" res-use="fitNote" res-container></div>'
    + '<table class="luma-table" res-display="hasResults">'
    + '<thead res="headRows" res-use="fitHeadRow" res-container></thead>'
    + '<tbody res="bodyRows" res-use="fitBodyRow" res-container></tbody></table>'
    + '<div class="fit-note fit-hw" res-display="hardware" res="hardware"></div>';

  static TEMPLATES = {
    fitNote: '<div res-attr="{ class: cls }" res-prop="text"></div>',
    fitHeadRow: '<tr res-prop="cells" res-use="fitHeadCell"></tr>',
    fitHeadCell: '<th res-attr="{ class: cls, colspan: colspan, rowspan: rowspan }" res-prop="text"></th>',
    fitBodyRow: '<tr res-prop="cells" res-use="fitCell" res-use-by="kind"></tr>',
    fitCell: '<td res-attr="{ class: cls, colspan: colspan, title: title }" res-prop="text"></td>',
    'fitCell:metric': '<td res-attr="{ class: cls }"><span res-attr="{ title: tip }" res-prop="text"></span>'
      + '<span class="sub" title="partial offload" res-display="item.sub" res-prop="sub"></span></td>',
    'fitCell:use': '<td><button data-fit-use res-onclick="res.use" res-prop="label" res-attr="{ class: cls, title: title, '
      + '\'data-fit-path\': path, \'data-fit-ctx\': context, \'data-fit-kv\': kv }"></button></td>',
  };

  constructor(state, defaults, actions = {}) {
    this._block = new FitTestBlock(state, defaults);
    this._actions = actions;
    this._views = new Map();
    this._observer = null;
    this._root = null;
  }

  static key(path) {
    let hash = 0;
    for (let i = 0; i < path.length; i++) hash = ((hash << 5) - hash + path.charCodeAt(i)) | 0;
    return 'k' + (hash >>> 0).toString(36);
  }

  blockHtml(path) {
    if (!path) return '';
    return `<div class="model-fittest" id="fit-${FitTestView.key(path)}" data-fit-path="${HtmlEscaper.escape(path)}"></div>`;
  }

  mountSlots(root) {
    if (!root) return;
    if (this._root !== root) this._watch(root);
    this._mountNew(root);
  }

  drawAll() {
    for (const [slot, view] of this._views) {
      if (slot.isConnected) view.set(this._block.data(slot.getAttribute('data-fit-path')));
      else this._views.delete(slot);
    }
  }

  settled() {
    return Promise.all([...this._views.values()].map((view) => view.settled()));
  }

  _watch(root) {
    if (this._observer) this._observer.disconnect();
    this._root = root;
    const Observer = root.ownerDocument && root.ownerDocument.defaultView && root.ownerDocument.defaultView.MutationObserver;
    if (!Observer) return;
    this._observer = new Observer(() => this._mountNew(root));
    this._observer.observe(root, { childList: true, subtree: true });
  }

  _mountNew(root) {
    for (const slot of root.querySelectorAll(FitTestView.SLOT_SELECTOR)) {
      if (!this._views.has(slot)) this._views.set(slot, this._mount(slot));
    }
  }

  _mount(slot) {
    const path = slot.getAttribute('data-fit-path');
    return new ResonantView({
      markup: FitTestView.MARKUP,
      templates: FitTestView.TEMPLATES,
      state: this._block.data(path),
      handlers: {
        start: (_data, event) => this._act(event, () => this._actions.start(path)),
        cancel: (_data, event) => this._act(event, () => this._actions.cancel()),
        use: (cell, event) => this._act(event, () => this._actions.use(cell.path, Number(cell.context), cell.kv)),
      },
    }).mount(slot);
  }

  _act(event, action) {
    if (event) event.stopPropagation();
    action();
  }
}
