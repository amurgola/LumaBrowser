import HtmlEscaper from '../../../../core/llm-server/ui/js/format/HtmlEscaper.js';
import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import SavedBadge from '../../../ui-kit/ui/SavedBadge.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class AutomationSection extends HubSection {
  static HOST_ID = 'autoSection';

  static QUEUE_EXAMPLE = `{
  "app": "gmail",
  "threadKey": "thread-18c2a",
  "title": "Invoice question from Dana",
  "summary": "Dana asks whether the March invoice included the add-on seats.",
  "priority": "high",
  "participants": ["Dana Reyes"],
  "url": "https://mail.google.com/mail/u/0/#inbox/18c2a",
  "labels": ["billing"],
  "kind": "mail (optional: chat, mail, calendar, task or other; read from the app when left out)",
  "body": "The latest message text (optional)"
}`;

  static ENRICH_EXAMPLE = `{
  "app": "slack",
  "threadKey": "C024BE91L:1712345678.000100",
  "summary": "Ops wants a decision on the rollout window by Friday.",
  "priority": "urgent",
  "labels": ["decision"],
  "context": { "deadline": "2026-10-10" },
  "taskId": "task_... (optional, links the item to a board task)"
}`;

  static MARKUP = `
    <h4 class="luma-section-label">Automation access</h4>
    <div class="luma-field-help">An automation such as n8n can push items into the activity feed (a mail digest, a calendar notice, anything worth knowing about your day) and add context to items it has already analysed. The Notifications tab's webhook keeps forwarding every intercepted notification to it; these endpoints are the way back.</div>
    <div class="luma-kv ext-mt-8">
      <div class="luma-kv-row"><span class="luma-kv-key">Base URL</span><span class="luma-kv-val"><code class="luma-code-inline" id="ext-hub-autoBase" res="baseUrl"></code></span></div>
      <div class="luma-kv-row"><span class="luma-kv-key">Activity</span><span class="luma-kv-val"><code class="luma-code-inline">POST</code> <code class="luma-code-inline" id="ext-hub-autoQueue" res="queueUrl"></code></span></div>
      <div class="luma-kv-row"><span class="luma-kv-key">Enrich</span><span class="luma-kv-val"><code class="luma-code-inline">POST</code> <code class="luma-code-inline" id="ext-hub-autoEnrich" res="enrichUrl"></code></span></div>
      <div class="luma-kv-row"><span class="luma-kv-key">Token</span><span class="luma-kv-val">
        <input type="password" class="luma-field-input" id="ext-hub-autoToken" readonly style="max-width:260px" res="token">
        ${HubSettingsTemplates.button('Copy', 'copy', { id: 'ext-hub-autoCopy' })}
        ${HubSettingsTemplates.button('Rotate', 'rotate', { id: 'ext-hub-autoRotate' })}
      </span></div>
    </div>
    <div class="luma-field-help ext-mt-8">Send <code class="luma-code-inline">Authorization: Bearer &lt;token&gt;</code> with each request.</div>
    <details class="ext-details ext-mt-8">
      <summary>Example: push an activity item</summary>
      <pre>${HtmlEscaper.escape(AutomationSection.QUEUE_EXAMPLE)}</pre>
    </details>
    <details class="ext-details">
      <summary>Example: enrich an item</summary>
      <pre>${HtmlEscaper.escape(AutomationSection.ENRICH_EXAMPLE)}</pre>
      <div class="luma-field-help">Address the thread by <code class="luma-code-inline">id</code> or by <code class="luma-code-inline">app</code> plus <code class="luma-code-inline">threadKey</code>.</div>
    </details>`;

  constructor(tab, { onInfo = () => {} } = {}) {
    super(tab);
    this._onInfo = onInfo;
  }

  html() {
    return HubSettingsTemplates.host(AutomationSection.HOST_ID);
  }

  bind(container) {
    super.bind(container);
    this._mountView(AutomationSection.HOST_ID, {
      markup: AutomationSection.MARKUP,
      state: { baseUrl: '', queueUrl: '', enrichUrl: '', token: '' },
      handlers: {
        copy: (item, event) => this._copy(event.currentTarget),
        rotate: () => this._rotate(),
      },
    });
  }

  async load() {
    if (!this._view) return;
    const info = await this.call('getInboundInfo');
    this._view.set({ baseUrl: info.baseUrl || '', queueUrl: info.queueUrl || '', enrichUrl: info.enrichUrl || '', token: info.token || '' }).flush();
    this._onInfo(info);
  }

  async _copy(button) {
    const token = this._view.state.token;
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      SavedBadge.flash(button, 'Copied');
    } catch (_) {
      this._tab.notify('Could not copy to the clipboard.', false);
    }
  }

  async _rotate() {
    const ok = await Dialogs.confirm('Rotate the token? Every automation using the old one must be updated.');
    if (!ok) return;
    await this.act(async () => {
      const { token } = await this.call('rotateInboundToken');
      this._view.set({ token }).flush();
    }, 'Token rotated.');
  }
}
