import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SyncStatusSection from './settings/SyncStatusSection.js';
import ConnectionsSection from './settings/ConnectionsSection.js';
import CalendarSourcesSection from './settings/CalendarSourcesSection.js';
import TaskSourcesSection from './settings/TaskSourcesSection.js';
import BoardColumnsSection from './settings/BoardColumnsSection.js';
import AutomationSection from './settings/AutomationSection.js';
import SummarySection from './settings/SummarySection.js';
import ContextsSection from './settings/ContextsSection.js';
import PeopleSection from './settings/PeopleSection.js';
import AssistantSettingsGroup from './settings/AssistantSettingsGroup.js';
import RulingsSection from './settings/RulingsSection.js';
import SignalSourcesSection from './settings/SignalSourcesSection.js';
import ExtensionIpc from '../../ui-kit/ui/ExtensionIpc.js';

export default class HubSettingsTab {
  static EXTENSION_ID = 'personal-hub';
  static CHANGED_CHANNEL = 'ext.personal-hub.changed';
  static NOTICE_MS = 6000;
  static NOTICE_STYLE = 'margin-top:0;min-height:17px;';
  static RELOAD_EVENTS = new Set(['sync.status', 'calendar.changed', 'calendar.synced', 'board.changed', 'task.changed', 'connection.changed', 'context.changed']);

  constructor() {
    this._ipc = null;
    this.invoke = null;
    this._container = null;
    this._detach = null;
    this._noticeTimer = null;
    this._notice = null;
    this._sections = this._buildSections();
  }

  async activate(context) {
    this._ipc = context.ipcBridge;
    this.invoke = ExtensionIpc.invoker(context.ipcBridge, HubSettingsTab.EXTENSION_ID);
    this._container = this._registerTab(context.slotManager);
    if (this._container) {
      this._notice = this._mountNotice();
      for (const section of this._all()) section.bind(this._container);
      this._subscribe();
    }
    await this.reloadAll();
  }

  deactivate() {
    clearTimeout(this._noticeTimer);
    if (this._detach) {
      try { this._detach(); } catch (_) {}
      this._detach = null;
    }
    for (const section of this._all()) section.unbind();
    this._container = null;
    this._notice = null;
  }

  async reloadAll() {
    if (!this._container) return;
    await Promise.all(this._all().map((section) => section.load().catch((err) => this.notify((err && err.message) || String(err), false))));
    this._sections.tasks.setColumns(this._sections.columns.columns());
  }

  notify(message, ok) {
    const notice = this._notice;
    if (!notice) return;
    notice.set({ notice: message || '', noticeColor: ok ? 'var(--good)' : 'var(--bad)' }).flush();
    clearTimeout(this._noticeTimer);
    if (message) this._noticeTimer = setTimeout(() => { notice.set({ notice: '' }); }, HubSettingsTab.NOTICE_MS);
  }

  html() {
    const s = this._sections;
    return `
    <div class="ext-status-row"><span class="luma-field-help" id="ext-hub-notice" style="${HubSettingsTab.NOTICE_STYLE}" res-scope res="notice"
      res-attr="{ style: '${HubSettingsTab.NOTICE_STYLE}' + (noticeColor ? 'color:' + noticeColor : '') }"></span></div>
    ${s.summary.html()}
    <hr class="ext-divider">
    ${s.contexts.html()}
    <hr class="ext-divider">
    ${s.people.html()}
    <hr class="ext-divider">
    ${s.assistant.html()}
    <hr class="ext-divider">
    ${s.sync.html()}
    <hr class="ext-divider">
    ${s.connections.html()}
    <hr class="ext-divider">
    ${s.calendars.html()}
    <hr class="ext-divider">
    ${s.tasks.html()}
    <hr class="ext-divider">
    ${s.columns.html()}
    <hr class="ext-divider">
    ${s.automation.html()}`;
  }

  _buildSections() {
    const sections = {};
    sections.summary = new SummarySection(this);
    sections.contexts = new ContextsSection(this);
    sections.people = new PeopleSection(this);
    sections.assistant = new AssistantSettingsGroup(this, { more: [RulingsSection, SignalSourcesSection] });
    sections.sync = new SyncStatusSection(this);
    sections.connections = new ConnectionsSection(this);
    sections.calendars = new CalendarSourcesSection(this);
    sections.tasks = new TaskSourcesSection(this);
    sections.columns = new BoardColumnsSection(this, { onSaved: (columns) => sections.tasks.setColumns(columns) });
    sections.automation = new AutomationSection(this, { onInfo: (info) => sections.calendars.setCallbackUrl(info && info.oauthCallbackUrl) });
    return sections;
  }

  _all() {
    const s = this._sections;
    return [s.summary, s.contexts, s.people, s.assistant, s.sync, s.connections, s.calendars, s.tasks, s.columns, s.automation];
  }

  _mountNotice() {
    const line = this._container.querySelector('#ext-hub-notice');
    return line ? new ResonantView({ state: { notice: '', noticeColor: '' } }).mount(line) : null;
  }

  _registerTab(slotManager) {
    return slotManager.register('settings-tab', HubSettingsTab.EXTENSION_ID, this.html(), {
      label: 'Hub',
      tabId: 'personal-hub',
      placement: 'tab',
      onActivate: () => this.reloadAll(),
    });
  }

  _subscribe() {
    if (!this._ipc || typeof this._ipc.on !== 'function') return;
    this._detach = this._ipc.on(HubSettingsTab.CHANGED_CHANNEL, (event) => {
      if (event && HubSettingsTab.RELOAD_EVENTS.has(event.type)) this.reloadAll();
    });
  }
}
