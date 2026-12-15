import HubWidgetBase from './HubWidgetBase.js';
import HubSettingsPanel from './HubSettingsPanel.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';

export default class HubFocusWidget extends HubWidgetBase {
  static REFRESH_EVENTS = ['focus.changed', 'task.changed', 'board.changed'];
  static FOCUS_PAGE = 'focus';
  static QUIET = 'Nothing in focus. Pick one task and start a session.';

  static MARKUP = HubWidgetTemplates.head('Focus', `<span class="hub-spacer"></span>${HubWidgetTemplates.settingsButton('openSettings')}`)
    + HubWidgetTemplates.ERROR_LINE
    + '<div class="hub-body hub-focus">'
    + '<div class="hub-focus-now" res-style="hasTask ? \'\' : \'is-empty\'" res-attr="{ \'data-task\': hasTask ? taskId : null }">'
    + '<div class="hub-focus-title" res="title" res-display="hasTask"></div>'
    + `<div class="hub-focus-quiet" res-display="!hasTask">${HubFocusWidget.QUIET}</div>`
    + '<div class="hub-focus-meta" res="where" res-display="hasTask && where"></div>'
    + '<div class="hub-focus-actions">'
    + '<button type="button" class="hub-btn hub-primary hub-focus-open-page" res-onclick="res.openPage">Open focus</button>'
    + '</div></div></div>';

  static mount(root, host) {
    return new HubFocusWidget(root, host).mount();
  }

  _renderShell() {
    this._mountView({
      markup: HubFocusWidget.MARKUP,
      state: { hasTask: false, taskId: '', title: '', where: '' },
      handlers: {
        openSettings: () => HubSettingsPanel.open(this.host, 'contexts', this.root.ownerDocument),
        openPage: () => this._openPage(),
      },
    });
  }

  dispose() {
    HubSettingsPanel.closeCurrent();
    super.dispose();
  }

  async _load() {
    const focus = await this.host.call('getFocus');
    return { now: (focus && focus.now) || null };
  }

  _paint() {
    const task = this._data.now;
    this.view.set({
      hasTask: !!task,
      taskId: task ? task.id : '',
      title: task ? task.title || 'Untitled task' : '',
      where: task ? HubFocusWidget._where(task) : '',
    });
  }

  _openPage() {
    const shown = this.host.showPage ? this.host.showPage(HubFocusWidget.FOCUS_PAGE) : null;
    if (shown && typeof shown.then === 'function') {
      shown.then((found) => { if (found === false) this._showError('The focus page is not installed.'); }, (err) => this._showError(err));
    }
  }

  static _where(task) {
    return [task.sourceLabel, task.listName].filter(Boolean).join(' / ');
  }
}
