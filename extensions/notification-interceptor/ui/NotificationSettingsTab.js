import Debounce from '../../ui-kit/ui/Debounce.js';
import ExtensionIpc from '../../ui-kit/ui/ExtensionIpc.js';
import SavedBadge from '../../ui-kit/ui/SavedBadge.js';
import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import NotificationLogTemplates from './NotificationLogTemplates.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class NotificationSettingsTab {
  static EXTENSION_ID = 'notification-interceptor';

  static TYPING_SAVE_MS = 500;

  static TEST_RESULT_MS = 6000;

  static MAX_ENTRIES = 50;

  static RESULT_STYLE = 'margin-top: 0;';

  static SETTINGS_HTML = `
    <div class="luma-field">
      <label class="luma-field-label">Webhook URL</label>
      <div class="ext-layout-inline ext-layout-inline--gap-sm">
        <input type="text" class="luma-field-input" id="ext-ni-webhookUrl" placeholder="https://example.com/webhook" style="flex:1;" res="webhookDraft" res-oninput="res.webhookTyped" res-onchange="res.saveWebhook">
      </div>
      <div class="luma-field-help">Every captured notification is sent here as a JSON POST. Saves as you type.</div>
    </div>
    <div class="luma-field">
      <div class="ext-status-row">
        <span class="luma-dot" id="ext-ni-status" res-style="webhookSet ? 'ok' : ''"></span>
        <span id="ext-ni-statusText" res="statusText"></span>
      </div>
    </div>
    <div class="luma-form-actions ext-form-buttons--start ext-mt-12">
      ${UiParts.button({ labelVar: 'testLabel', on: 'testWebhook', id: 'ext-ni-testBtn', attrs: 'disabled: testing' })}
      <span class="luma-field-help" id="ext-ni-testResult" res="testResult" res-attr="{ style: testStyle }"></span>
    </div>

    <hr class="ext-divider">

    <div class="ext-layout-inline ext-layout-inline--space-between">
      <h4 class="luma-section-label" style="margin:0;">Recent notifications <span class="luma-badge muted" id="ext-ni-count" res="countText"></span></h4>
      ${UiParts.button({ label: 'Clear', on: 'clearLog', small: true, id: 'ext-ni-clearBtn' })}
    </div>
    <div class="luma-list ext-mt-8" id="ext-ni-log" res="entries" res-use="niEntry" res-empty="niEmpty" res-container></div>

    <details class="ext-details">
      <summary>Example webhook payload</summary>
      <pre>{
  "timestamp": "2026-03-24T12:00:00.000Z",
  "source": "example.com",
  "title": "New Message",
  "body": "You have a new notification",
  "icon": "https://example.com/icon.png",
  "tag": "msg-123",
  "url": "https://example.com/inbox",
  "tabId": 0,
  "tabTitle": "Example Site"
}</pre>
    </details>
  `;

  constructor() {
    this.invoke = null;
    this._container = null;
    this._view = null;
    this._webhookUrl = '';
    this._count = 0;
    this._entries = [];
    this._testTimer = null;
  }

  get count() {
    return this._count;
  }

  async activate(context) {
    this.invoke = ExtensionIpc.invoker(context.ipcBridge, NotificationSettingsTab.EXTENSION_ID);
    this._container = this._registerTab(context.slotManager);
    if (this._container) this._mountView();
    await this.load();
  }

  deactivate() {
    if (this._testTimer) {
      clearTimeout(this._testTimer);
      this._testTimer = null;
    }
    this._container = null;
    this._view = null;
    this._entries = [];
  }

  async load() {
    await this._loadSettings();
    await this._loadLog();
  }

  addIngested(ingestResult) {
    this._count = ingestResult.count || (this._count + 1);
    if (ingestResult.entry) this._entries.unshift(ingestResult.entry);
    this._entries = this._entries.slice(0, NotificationSettingsTab.MAX_ENTRIES);
    this._renderLog();
  }

  _registerTab(slotManager) {
    return slotManager.register('settings-tab', NotificationSettingsTab.EXTENSION_ID, NotificationSettingsTab.SETTINGS_HTML, {
      label: 'Notifications',
      tabId: 'notifications',
      onActivate: () => this.load(),
    });
  }

  _mountView() {
    const saveSoon = Debounce.wrap(() => this._saveWebhookUrl(), NotificationSettingsTab.TYPING_SAVE_MS);
    this._view = new ResonantView({
      templates: NotificationLogTemplates.TEMPLATES,
      state: {
        webhookDraft: '', webhookSet: false, statusText: NotificationSettingsTab._statusText(''), testing: false,
        testLabel: 'Send a test', testResult: '', testStyle: NotificationSettingsTab.RESULT_STYLE, countText: '0', entries: [],
      },
      handlers: {
        webhookTyped: () => saveSoon(),
        saveWebhook: () => this._saveWebhookUrl(),
        testWebhook: () => this._testWebhook(),
        clearLog: () => this._clearLog(),
      },
    }).mount(this._container).flush();
  }

  _show(values) {
    if (this._view) this._view.set(values).flush();
  }

  _webhookInput() {
    return this._container ? this._container.querySelector('#ext-ni-webhookUrl') : null;
  }

  async _loadSettings() {
    try {
      this._webhookUrl = await this.invoke('getWebhookUrl');
      this._fillWebhookUrl();
      this._updateStatus();
    } catch (e) {
      console.error('notification-interceptor: failed to load settings:', e);
    }
  }

  _fillWebhookUrl() {
    const input = this._webhookInput();
    if (input && document.activeElement !== input) this._show({ webhookDraft: this._webhookUrl || '' });
  }

  async _loadLog() {
    if (!this._view) return;
    try {
      const { entries, count } = await this.invoke('getLog');
      this._entries = entries || [];
      this._count = count || 0;
      this._renderLog();
    } catch (e) {
      console.error('notification-interceptor: failed to load log:', e);
    }
  }

  async _clearLog() {
    const ok = await Dialogs.confirm('Clear the notification log?');
    if (!ok) return;
    await this.invoke('clearLog');
    await this._loadLog();
  }

  async _saveWebhookUrl() {
    const input = this._webhookInput();
    if (!input) return;
    const url = String(this._view.state.webhookDraft || '').trim();
    if (url === this._webhookUrl) return;
    await this.invoke('saveWebhookUrl', url);
    this._webhookUrl = url;
    this._updateStatus();
    SavedBadge.flash(input);
    if (typeof window.updateWebhookStatus === 'function') window.updateWebhookStatus(url);
  }

  async _testWebhook() {
    const url = String(this._view.state.webhookDraft || '').trim();
    if (!url) {
      this._setTestResult('Enter a webhook URL first.', false);
      return;
    }
    this._show({ testing: true, testLabel: 'Sending' });
    try {
      const result = await this.invoke('testWebhook', url);
      if (result.success) this._setTestResult('Test payload delivered.', true);
      else this._setTestResult(`Test failed: ${result.error}`, false);
    } catch (error) {
      this._setTestResult('Test failed.', false);
    } finally {
      this._show({ testing: false, testLabel: 'Send a test' });
    }
  }

  _setTestResult(msg, ok) {
    const color = ok === undefined ? '' : ` color: ${ok ? 'var(--good)' : 'var(--bad)'};`;
    this._show({ testResult: msg || '', testStyle: NotificationSettingsTab.RESULT_STYLE + color });
    if (this._testTimer) clearTimeout(this._testTimer);
    if (msg) this._testTimer = setTimeout(() => this._show({ testResult: '' }), NotificationSettingsTab.TEST_RESULT_MS);
  }

  _updateStatus() {
    this._show({ webhookSet: !!this._webhookUrl, statusText: NotificationSettingsTab._statusText(this._webhookUrl) });
  }

  static _statusText(webhookUrl) {
    return webhookUrl
      ? `Forwarding to ${NotificationSettingsTab._hostOf(webhookUrl)}`
      : 'Webhook: not configured. Notifications are logged but not forwarded.';
  }

  static _hostOf(url) {
    try {
      return new URL(url).hostname;
    } catch (_) {
      return 'configured';
    }
  }

  _renderLog() {
    this._show({ countText: String(this._count), entries: NotificationLogTemplates.rows(this._entries) });
  }
}
