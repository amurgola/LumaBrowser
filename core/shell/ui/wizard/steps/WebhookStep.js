import WizardStepView from './WizardStepView.js';

export default class WebhookStep extends WizardStepView {
  static ID = 'webhook';

  static DESC = 'Every intercepted web notification gets POSTed to this URL as JSON. Leave empty to capture-and-log only '
    + '(you can add a URL later).';

  static TEST_LABEL = 'Send test notification';

  constructor(wizard) {
    super(wizard);
    this._loaded = false;
  }

  enter() {
    if (!this._state.webhookUrl) {
      this._loadSaved().then(() => {
        if (this._isCurrent('webhook')) this.render();
      });
    }
    this.render();
  }

  render() {
    this._show({
      title: 'Where should notifications go?',
      desc: WebhookStep.DESC,
      sections: [{
        key: 'webhook',
        kind: 'webhook',
        url: this._state.webhookUrl,
        testLabel: WebhookStep.TEST_LABEL,
        testing: false,
        statusText: '',
        statusTone: '',
        run: (_entry, event) => { this._state.webhookUrl = String(event.target.value || '').trim(); },
        onPress: () => this._test(),
      }],
    });
  }

  async _loadSaved() {
    if (this._loaded || !this._w.enabledExtensions().includes('notification-interceptor')) return;
    this._loaded = true;
    if (!window.electronAPI || !window.electronAPI.getWebhookUrl) return;
    try {
      const url = await window.electronAPI.getWebhookUrl();
      if (typeof url === 'string') this._state.webhookUrl = url;
    } catch (_) {}
  }

  async _test() {
    const url = this._state.webhookUrl;
    if (!url) { this._write({ statusTone: 'err', statusText: 'Enter a URL first.' }); return; }
    this._write({ testing: true, testLabel: 'Sending…', statusTone: 'info', statusText: 'Sending a test payload…' });
    try {
      const test = window.electronAPI.testWebhookDirect || window.electronAPI.testWebhook;
      const result = await test(url);
      if (result && result.success) this._write({ statusTone: 'ok', statusText: `Webhook responded ${result.status || 'OK'}.` });
      else this._write({ statusTone: 'err', statusText: (result && result.error) || 'Webhook did not respond successfully.' });
    } catch (err) {
      this._write({ statusTone: 'err', statusText: err.message || 'Request failed.' });
    } finally {
      this._write({ testing: false, testLabel: WebhookStep.TEST_LABEL });
    }
  }

  _write(values) {
    const section = this.liveSection('webhook');
    if (section) Object.assign(section, values);
  }
}
