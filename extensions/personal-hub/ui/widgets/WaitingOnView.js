import HubWidgetBase from './HubWidgetBase.js';
import DelegationStyles from './DelegationStyles.js';
import DelegationWords from './DelegationWords.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';

export default class WaitingOnView extends HubWidgetBase {
  static REFRESH_EVENTS = ['assistant.TaskDelegated', 'assistant.DelegationAnswered', 'assistant.DelegationOverdue', 'assistant.DelegationClosed'];
  static EMPTY = 'Nothing is handed off. Hand a task off from its detail and it waits here until it comes back.';

  static ROW = '<div class="hub-waiting-row" res-attr="{ \'data-delegation-id\': item.id }"><div class="hub-waiting-main">'
    + '<div class="hub-waiting-title" res-prop="taskTitle" res-attr="{ title: item.taskTitle }"></div>'
    + '<div class="hub-waiting-who" res-prop="who"></div>'
    + '<div class="hub-waiting-when" res-prop="when" res-style="overdue ? \'is-overdue\' : \'\'"></div>'
    + HubWidgetTemplates.SNAPSHOT_LIST
    + '</div><button type="button" class="hub-row-action" res-prop="actionLabel" res-onclick="res.settle"></button></div>';

  static mount(root, host, { onClose = null } = {}) {
    return new WaitingOnView(root, host, { onClose }).mount();
  }

  constructor(root, host, { onClose = null } = {}) {
    super(root, host);
    this._onClose = onClose;
  }

  _renderShell() {
    DelegationStyles.ensure(this.root.ownerDocument);
    const close = this._onClose ? `<span class="hub-spacer"></span>${HubWidgetTemplates.closeButton('close')}` : '';
    this._mountView({
      markup: HubWidgetTemplates.head('Waiting on', close) + HubWidgetTemplates.ERROR_LINE
        + '<div class="hub-body hub-waiting"><div res="handOffs" res-use="handOff" res-empty="noHandOffs"></div></div>',
      templates: { handOff: WaitingOnView.ROW, noHandOffs: `<div class="hub-empty">${WaitingOnView.EMPTY}</div>`, ...HubWidgetTemplates.SNAPSHOT_TEMPLATES },
      state: { handOffs: [] },
      handlers: {
        settle: (row) => this.act(() => this.host.call('assistant', row.method, [row.id])),
        close: () => { if (this._onClose) this._onClose(); },
      },
    });
  }

  async _load() {
    return (await this.host.call('assistant', 'DelegationService.listWaitingOn', [])) || [];
  }

  _paint() {
    this.view.set({ handOffs: this._data.map((row) => WaitingOnView._row(row)) });
  }

  static _row(row) {
    const answered = row.state === 'Answered';
    return {
      key: row.id,
      id: row.id,
      taskTitle: row.taskTitle,
      who: `${row.personName}. ${DelegationWords.howAsked(row)}.`,
      when: DelegationWords.status(row),
      overdue: row.state === 'Overdue',
      snapshot: row.replyText ? [{ key: row.id, kind: 'text', from: `${row.personName} replied`, text: row.replyText }] : [],
      actionLabel: answered ? 'Mark done' : 'Take it back',
      method: answered ? 'DelegationService.confirmDone' : 'DelegationService.takeOver',
    };
  }
}
