import ResonantView from '../../resonant/ResonantView.js';
import UiParts from '../../templates/UiParts.js';
import CodeIcons from '../CodeIcons.js';

export default class BottomPanel {
  static TABS = [{ id: 'problems', label: 'Problems' }, { id: 'console', label: 'Console' }];
  static NO_PROBLEMS = 'No problems in the open files.';
  static NO_CONSOLE = 'Nothing yet. Open the preview and the page\'s console output and errors show here.';

  static HEAD = '<div class="ce-panel-head"><div class="ce-panel-tabs" res="tabs" res-use="panelTab" res-container></div>'
    + '<div class="ce-actions">'
    + UiParts.iconButton({ iconHtml: CodeIcons.CLEAR, name: 'Clear console', on: 'clear', display: "tab === 'console'" })
    + UiParts.iconButton({ iconHtml: CodeIcons.CLOSE, name: 'Close panel', on: 'close' })
    + '</div></div>';

  static MARKUP = BottomPanel.HEAD
    + '<div class="ce-panel-list" res="problems" res-use="problemRow" res-empty="noProblems" res-container res-attr="{ hidden: tab !== \'problems\' }"></div>'
    + '<div class="ce-panel-list ce-panel-console" res="entries" res-use="consoleRow" res-empty="noConsole" res-container res-attr="{ hidden: tab !== \'console\' }"></div>';

  static TAB = '<button type="button" class="ce-panel-tab" res-style="active ? \'ce-panel-tab--active\' : \'\'" res-onclick="res.pickTab" '
    + 'res-attr="{ \'data-tab\': id }"><span res-prop="label"></span><span class="ce-panel-count" res-prop="count" res-display="count"></span></button>';

  static PROBLEM = '<div class="ce-problem" res-style="\'ce-problem--\' + severity" res-onclick="res.openProblem" res-attr="{ title: message }">'
    + `<span class="ce-problem-icon ce-problem-icon--error" res-display="severity === 'error'">${CodeIcons.ERROR}</span>`
    + `<span class="ce-problem-icon ce-problem-icon--warning" res-display="severity === 'warning'">${CodeIcons.WARNING}</span>`
    + '<span class="ce-problem-text" res-prop="message"></span><span class="ce-problem-where" res-prop="where"></span></div>';

  static ENTRY = '<div class="ce-console-row" res-style="\'ce-console-row--\' + level">'
    + '<span class="ce-panel-count" res-prop="count" res-display="count"></span><span class="ce-console-text" res-prop="text"></span>'
    + '<button type="button" class="ce-console-where" res-prop="where" res-display="where" res-onclick="res.openEntry" '
    + 'res-attr="{ disabled: !path, title: path ? \'Open \' + where : where }"></button>'
    + UiParts.iconButton({ iconHtml: CodeIcons.ASK, name: 'Add this error to the chat', on: 'ask', display: 'isError' })
    + '</div>';

  constructor(host, { onOpen, onAsk, onClear, onClose }) {
    this._onOpen = onOpen;
    this._counts = { problems: 0, console: 0 };
    this._view = new ResonantView({
      markup: BottomPanel.MARKUP,
      templates: {
        panelTab: BottomPanel.TAB, problemRow: BottomPanel.PROBLEM, consoleRow: BottomPanel.ENTRY,
        noProblems: UiParts.empty(BottomPanel.NO_PROBLEMS, { plain: true }), noConsole: UiParts.empty(BottomPanel.NO_CONSOLE, { plain: true }),
      },
      state: { tab: 'problems', tabs: [], problems: [], entries: [] },
      handlers: {
        pickTab: (tab) => this.show(tab.id),
        openProblem: (row) => this._onOpen(row.path, row.line, row.column),
        openEntry: (row) => { if (row.path) this._onOpen(row.path, row.line || 1, 1); },
        ask: (row) => onAsk(ResonantView.plain(row)),
        clear: () => onClear(),
        close: () => onClose(),
      },
    }).mount(host);
    this._consoleList = host.querySelector('.ce-panel-console');
    this._drawTabs();
  }

  get tab() {
    return this._view.state.tab;
  }

  show(tab) {
    this._view.set({ tab });
    this._drawTabs();
  }

  setProblems(rows) {
    this._counts.problems = rows.length;
    this._view.set({ problems: rows });
    this._drawTabs();
  }

  setConsole(rows, errors) {
    this._counts.console = errors;
    this._view.set({ entries: rows }).flush();
    this._drawTabs();
    this._consoleList.scrollTop = this._consoleList.scrollHeight;
  }

  _drawTabs() {
    const active = this._view.state.tab;
    this._view.set({
      tabs: BottomPanel.TABS.map(({ id, label }) => ({ key: id, id, label, count: this._counts[id] ? String(this._counts[id]) : '', active: id === active })),
    }).flush();
  }
}
