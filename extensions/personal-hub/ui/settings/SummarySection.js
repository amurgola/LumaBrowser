import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class SummarySection extends HubSection {
  static DEFAULT_OPTION = '<option value="">Use the active provider (default)</option>';
  static WRITING = 'Writing summaries now.';

  static MARKUP = HubSettingsTemplates.heading('Summaries')
    + '<div class="luma-field-help">The Hub can distil your activity into one card per context: what is going on, and whether anyone is waiting on you. A model writes each card and only rewrites it when that context\'s items change. It only proposes: it never creates tasks or dismisses anything. Without it the cards still show, filled in by plain rules.</div>'
    + '<div res="summary">'
    + `<div class="ext-form-row-inline ext-mt-8">${UiParts.check('enabled', { label: 'Write summaries with a model', on: 'setEnabled', attrs: 'id: \'ext-hub-sumEnabled\'' })}</div>`
    + '<div class="ext-form-row-inline ext-mt-8">'
    + '<label class="luma-field-label" for="ext-hub-sumModel" style="margin:0">Model</label>'
    + `<select class="luma-field-input" id="ext-hub-sumModel" aria-label="Model that writes the summaries" res-prop="model" res-options="models" res-onchange="res.saveModel">${SummarySection.DEFAULT_OPTION}</select>`
    + HubSettingsTemplates.button('Summarise now', 'runNow', { id: 'ext-hub-sumRunBtn', title: 'Write every card again now', attrs: 'disabled: !canRun' })
    + '</div>'
    + '<div class="luma-field-help" id="ext-hub-sumStatus" res-prop="statusText"></div>'
    + `<div class="ext-form-row-inline ext-mt-8">${UiParts.check('sources', { label: 'Let the model ask for more from the source', on: 'setSources', attrs: 'id: \'ext-hub-sumSources\'' })}</div>`
    + '</div>'
    + '<div class="luma-field-help">A notification is often one line. With this on, the model can ask the Hub to open what it cannot judge (a chat conversation, a mail) in the signed-in session it came from and read it, a few per card. It happens in a hidden tab; your own tabs stay where they are. Opening a mail marks it as read.</div>'
    + '<div class="luma-field-help">A small local model is enough and keeps everything on this computer; it needs to be loaded while you work.</div>';

  constructor(tab) {
    super(tab);
    this._view = null;
  }

  html() {
    return HubSettingsTemplates.host('sumSection');
  }

  bind(container) {
    super.bind(container);
    this._view = new ResonantView({
      markup: SummarySection.MARKUP,
      state: { summary: { enabled: false, sources: false, model: '', canRun: false, statusText: '' }, models: [] },
      handlers: {
        setEnabled: () => this._setEnabled(),
        setSources: () => this._setSources(),
        saveModel: () => this._saveModel(),
        runNow: () => this._runNow(),
      },
    }).mount(this.$('sumSection'));
  }

  unbind() {
    this._view = null;
    super.unbind();
  }

  async load() {
    if (!this._root) return;
    const [{ status }, picker] = await Promise.all([this.call('summaryStatus'), this._loadModels()]);
    this._show(status || {}, picker);
  }

  async _loadModels() {
    const { models = [], chosen = '' } = await this.call('listSummaryModels').catch(() => ({}));
    return {
      models: models.map((model) => ({ value: model.value, label: model.label, disabled: model.unavailable === true })),
      model: models.some((model) => model.value === chosen) ? chosen : '',
    };
  }

  _show(status, picker) {
    if (!this._view) return;
    this._view.set({ models: picker.models });
    Object.assign(this._view.state.summary, {
      enabled: !!status.enabled,
      sources: !!status.sources,
      model: picker.model,
      canRun: !!status.available && !status.running,
      statusText: SummarySection.statusText(status),
    });
    this._view.flush();
  }

  static statusText(status) {
    if (!status.available) return 'No language model service is available to the Hub.';
    const model = status.model ? `Using ${status.model}.` : 'No model is set up yet: pick one above, or set a provider in Settings.';
    if (status.running) return `${model} ${SummarySection.WRITING}`;
    if (status.lastError) return `${model} Last attempt failed: ${status.lastError}`;
    if (!status.enabled) return `${model} Summaries are off: cards are filled in by rules.`;
    return status.lastRunAt ? `${model} Last written ${new Date(status.lastRunAt).toLocaleTimeString()}.` : `${model} Cards are written as activity arrives.`;
  }

  _setEnabled() {
    const { enabled } = this._view.state.summary;
    return this.act(() => this.call('setSummariesEnabled', enabled), enabled ? 'Summaries are on.' : 'Summaries are off.');
  }

  _setSources() {
    const on = this._view.state.summary.sources;
    return this.act(() => this.call('setSummarySources', on), on ? 'The model may ask for more from the source.' : 'The model works from the notifications alone.');
  }

  _saveModel() {
    const { model } = this._view.state.summary;
    return this.act(() => this.call('setSummaryModel', model), 'Summary model saved.');
  }

  _runNow() {
    Object.assign(this._view.state.summary, { canRun: false, statusText: SummarySection.WRITING });
    return this.act(() => this._writeAll(), 'Summaries written.');
  }

  async _writeAll() {
    try {
      const { result } = await this.call('summarizeNow', { force: true });
      if (result && result.failed) throw new Error(`${result.failed} card${result.failed === 1 ? '' : 's'} could not be written; see the status line.`);
    } catch (err) {
      await this.load().catch(() => {});
      throw err;
    }
  }
}
