import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SummarySection from '../settings/SummarySection.js';
import ContextsSection from '../settings/ContextsSection.js';
import PeopleSection from '../settings/PeopleSection.js';
import AssistantSettingsGroup from '../settings/AssistantSettingsGroup.js';
import RulingsSection from '../settings/RulingsSection.js';
import AssistantTier from '../AssistantTier.js';
import HubWidgetStyles from './HubWidgetStyles.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';

export default class HubSettingsPanel {
  static NOTICE_MS = 6000;
  static ASSISTANT_PANE = 'assistant';
  static PANES = [
    { key: 'summary', label: 'Summaries', section: SummarySection },
    { key: 'contexts', label: 'Contexts', section: ContextsSection },
    { key: 'people', label: 'People', section: PeopleSection },
    { key: HubSettingsPanel.ASSISTANT_PANE, label: 'Assistant', section: AssistantSettingsGroup, options: { more: [RulingsSection] } },
  ];
  static FOOT = 'Accounts, calendars, task trackers, automation and the assistant\'s machine signals are set up in Settings > Hub.';

  static TAB = '<button role="tab" res-prop="label" res-style="on ? \'is-on\' : \'\'" '
    + 'res-attr="{ \'data-pane\': item.key, \'aria-selected\': item.on ? \'true\' : \'false\' }" res-onclick="res.pickPane"></button>';

  static _current = null;

  static openPerson(host, person, doc = document) {
    return HubSettingsPanel.open(host, 'people', doc, person);
  }

  static open(host, pane = 'summary', doc = document, target = null) {
    if (HubSettingsPanel._current) HubSettingsPanel._current.close();
    const panel = new HubSettingsPanel(host, doc);
    HubSettingsPanel._current = panel;
    panel.shown = panel.show(pane, target);
    return panel;
  }

  static closeCurrent() {
    if (HubSettingsPanel._current) HubSettingsPanel._current.close();
  }

  static _markup(sections) {
    const panes = sections.map((s) => `<div class="hub-settings-pane" data-pane="${s.key}" res-scope res-display="pane === '${s.key}'">`
      + `${s.instance.html()}</div>`).join('');
    return '<div class="hub-settings" role="dialog" aria-label="Hub settings">'
      + '<div class="hub-settings-head"><h2 class="hub-title">Hub settings</h2>'
      + '<div class="hub-seg hub-settings-tabs" role="tablist" res="tabs" res-use="paneTab" res-container></div>'
      + '<span class="hub-spacer"></span>'
      + `<button class="hub-icon-btn hub-settings-close" title="Close" aria-label="Close" res-onclick="res.close">${HubWidgetTemplates.icon('close')}</button></div>`
      + '<div class="hub-settings-notice" id="ext-hub-notice" res="notice" res-style="noticeError ? \'is-error\' : \'\'"></div>'
      + `<div class="hub-settings-body">${panes}</div>`
      + `<div class="hub-settings-foot">${HubSettingsPanel.FOOT}</div>`
      + '</div>';
  }

  constructor(host, doc = document) {
    this._host = host;
    this._doc = doc;
    this._el = null;
    this._view = null;
    this._noticeTimer = null;
    this._sections = HubSettingsPanel.PANES.map((p) => ({ ...p, instance: new p.section(this, p.options) }));
    this._onKey = (e) => { if (e.key === 'Escape') this.close(); };
  }

  isOpen() {
    return !!this._el;
  }

  async show(pane = 'summary', target = null) {
    if (this._el) this.close();
    HubWidgetStyles.ensure(this._doc);
    this._mountDialog(HubSettingsPanel.PANES.some((p) => p.key === pane) ? pane : 'summary');
    this._doc.addEventListener('keydown', this._onKey);
    for (const s of this._sections) s.instance.bind(this._el.querySelector(`.hub-settings-pane[data-pane="${s.key}"]`));
    const shown = this._sections.find((s) => s.key === this._view.state.pane);
    if (target && typeof shown.instance.focus === 'function') shown.instance.focus(target);
    await this.reloadAll();
  }

  close() {
    clearTimeout(this._noticeTimer);
    this._doc.removeEventListener('keydown', this._onKey);
    for (const s of this._sections) s.instance.unbind();
    if (this._el && this._el.parentNode) this._el.parentNode.removeChild(this._el);
    this._el = null;
    this._view = null;
    if (HubSettingsPanel._current === this) HubSettingsPanel._current = null;
  }


  invoke(channel, ...args) {
    if (channel === AssistantTier.EVERYDAY) return AssistantTier.envelope(this._host, args[0], args[1] || []);
    return this._host.call('settingsInvoke', channel, args);
  }

  notify(message, ok) {
    if (!this._view) return;
    this._view.set({ notice: message || '', noticeError: !ok });
    clearTimeout(this._noticeTimer);
    if (message) this._noticeTimer = setTimeout(() => { if (this._view) this._view.state.notice = ''; }, HubSettingsPanel.NOTICE_MS);
  }

  async reloadAll() {
    if (!this._el) return;
    await Promise.all(this._sections.map((s) => s.instance.load().catch((err) => this.notify((err && err.message) || String(err), false))));
  }


  _mountDialog(pane) {
    this._el = this._doc.createElement('div');
    this._el.className = 'hub-settings-backdrop';
    this._el.setAttribute('res-onmousedown', 'res.backdrop');
    this._doc.body.appendChild(this._el);
    this._view = new ResonantView({
      markup: HubSettingsPanel._markup(this._sections),
      templates: { paneTab: HubSettingsPanel.TAB },
      state: { pane, tabs: HubSettingsPanel._tabs(pane), notice: '', noticeError: false },
      handlers: {
        pickPane: (tab) => this._view.set({ pane: tab.key, tabs: HubSettingsPanel._tabs(tab.key) }),
        close: () => this.close(),
        backdrop: (item, event) => { if (event.target === event.currentTarget) this.close(); },
      },
    }).mount(this._el).flush();
  }

  static _tabs(pane) {
    return HubSettingsPanel.PANES.map((p) => ({ key: p.key, label: p.label, on: p.key === pane }));
  }
}
