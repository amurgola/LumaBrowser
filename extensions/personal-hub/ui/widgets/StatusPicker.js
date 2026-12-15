import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import TaskChrome from './TaskChrome.js';

export default class StatusPicker {
  static EMPTY = 'ClickUp did not return the statuses of this list. Try again after the next sync.';

  static MARKUP = '<div class="hub-picker" role="dialog" res-attr="{ \'aria-label\': label }">'
    + '<div class="hub-section-label" res="where"></div>'
    + '<h3 class="hub-picker-title" res="title"></h3>'
    + '<p class="hub-sub hub-picker-help" res="help"></p>'
    + '<div class="hub-picker-list" res="statuses" res-use="statusOption" res-empty="noStatuses" res-container></div>'
    + '<div class="hub-picker-actions"><button class="hub-btn hub-picker-cancel" res-onclick="res.cancel">Cancel</button></div>'
    + '</div>';

  static OPTION = '<button class="hub-picker-option" res-attr="{ \'data-status\': item.status }" res-onclick="res.choose">'
    + TaskChrome.STATUS_PILL + '<span class="hub-sub" res-prop="note"></span></button>';

  constructor(root) {
    this._root = root;
    this._el = null;
    this._resolve = null;
  }

  isOpen() {
    return !!this._el;
  }

  pick({ taskTitle = '', columnTitle = '', where = '', statuses = [] } = {}) {
    this.close();
    return new Promise((resolve) => {
      this._resolve = resolve;
      this._el = this._mount({ taskTitle, columnTitle, where, statuses });
      this._focusFirst();
    });
  }

  close(value = null) {
    if (this._el && this._el.parentNode) this._el.parentNode.removeChild(this._el);
    this._el = null;
    const resolve = this._resolve;
    this._resolve = null;
    if (resolve) resolve(value);
  }

  _mount({ taskTitle, columnTitle, where, statuses }) {
    const backdrop = this._root.ownerDocument.createElement('div');
    backdrop.className = 'hub-picker-backdrop';
    backdrop.setAttribute('res-onclick', 'res.backdrop');
    this._root.appendChild(backdrop);
    new ResonantView({
      markup: StatusPicker.MARKUP,
      templates: { statusOption: StatusPicker.OPTION, noStatuses: `<div class="hub-empty">${StatusPicker.EMPTY}</div>` },
      state: {
        label: `Pick a ClickUp status for ${columnTitle}`,
        where: where || 'ClickUp',
        title: `Which status is "${columnTitle}"?`,
        help: `"${taskTitle}" needs a ClickUp status to move. The one you pick is linked to ${columnTitle}, so tasks with it show there from now on.`,
        statuses: statuses.map((status) => StatusPicker._row(status, columnTitle)),
      },
      handlers: {
        backdrop: (item, event) => { if (event.target === event.currentTarget) this.close(); },
        cancel: () => this.close(),
        choose: (row) => this.close(row.status),
      },
    }).mount(backdrop).flush();
    return backdrop;
  }

  static _row(status, columnTitle) {
    const elsewhere = status.columnTitle && status.columnTitle !== columnTitle;
    return {
      key: status.status,
      status: status.status,
      ...TaskChrome.statusFields({ remoteStatus: status.status, remoteStatusColor: status.color, sourceLabel: 'ClickUp' }),
      note: elsewhere ? `now in ${status.columnTitle}; its tasks move here` : (status.columnTitle ? 'already here' : 'not linked yet'),
    };
  }

  _focusFirst() {
    const first = this._el.querySelector('.hub-picker-option');
    if (first) first.focus();
  }
}
