import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import DefaultProviderOptions from './DefaultProviderOptions.js';
import ProviderCardShell from './ProviderCardShell.js';

export default class EditableProviderCard {
  static FETCH_TEXT = 'Fetch models';

  static TYPE_FIELDS = {
    openai: { endpointHint: 'http://localhost:1234', keyLabel: 'API key (optional)' },
    anthropic: { endpointHint: 'https://api.anthropic.com', keyLabel: 'API key' },
  };
  static OTHER_FIELDS = { endpointHint: 'http://localhost:1234', keyLabel: 'API key' };

  static TEMPLATE = EditableProviderCard.template(EditableProviderCard.OTHER_FIELDS);
  static TYPE_TEMPLATES = Object.fromEntries(Object.entries(EditableProviderCard.TYPE_FIELDS)
    .map(([type, fields]) => [type, EditableProviderCard.template(fields)]));

  static template({ endpointHint, keyLabel }) {
    return ProviderCardShell.template('<div class="form-group">'
      + '<label class="form-label">Endpoint</label>'
      + '<div class="gs-inline-controls">'
      + `<input type="text" class="form-input" data-field="endpoint" placeholder="${endpointHint}" res-prop="endpoint">`
      + '<button class="btn btn-fetch provider-fetch-btn" res-prop="fetchText" res-onclick="res.fetchModels" res-attr="{ disabled: fetching }"></button>'
      + '</div></div>'
      + '<div class="form-group">'
      + `<label class="form-label">${keyLabel}</label>`
      + '<input type="password" class="form-input" data-field="apiKey" placeholder="sk-..." res-prop="apiKey">'
      + '</div>'
      + '<div class="form-group">'
      + '<label class="form-label">Model</label>'
      + '<select class="form-select provider-model-select" data-field="selectedModel" res-prop="selectedModel" res-options="modelOptions">'
      + '<option value="">Select a model...</option></select>'
      + '</div>'
      + '<div class="form-buttons provider-card-actions">'
      + '<button class="btn btn-primary provider-save-btn" res-onclick="res.saveProvider">Save</button>'
      + '<button class="btn btn-danger provider-delete-btn" res-onclick="res.removeProvider">Remove</button>'
      + '</div>');
  }

  static statusText(config) {
    if (config.endpoint && config.selectedModel) return 'Configured';
    return config.endpoint ? 'Endpoint set' : 'Not configured';
  }

  static isConfigured(config) {
    return !!(config.endpoint && config.selectedModel);
  }

  static row(config, open) {
    return {
      ...ProviderCardShell.row(config, config.type || '', EditableProviderCard.parts(config), open),
      endpoint: config.endpoint || '',
      apiKey: config.apiKey || '',
      selectedModel: config.selectedModel || '',
      modelOptions: ProviderCardShell.modelOptions(config.models, (model) => model.id),
      fetching: false,
      fetchText: EditableProviderCard.FETCH_TEXT,
    };
  }

  static parts(config) {
    return {
      name: config.name || DefaultProviderOptions.TYPE_LABELS[config.type] || config.type,
      meta: config.selectedModel || config.endpoint || '',
      status: EditableProviderCard.statusText(config),
      ok: EditableProviderCard.isConfigured(config),
    };
  }

  static async fetchModels(row, config, ctx) {
    const endpoint = row.endpoint.trim();
    if (!endpoint) return;
    row.fetching = true;
    row.fetchText = 'Fetching...';
    try {
      const result = await window.ipcBridge.invoke('core.llm.fetchModelsForEndpoint', config.type, endpoint, row.apiKey.trim());
      if (result.success && result.models) {
        config.models = result.models;
        row.modelOptions = ProviderCardShell.modelOptions(result.models, (model) => model.id);
        row.selectedModel = '';
      } else {
        ctx.feedback.toast('Could not fetch models: ' + (result.error || 'Unknown error'), 'bad');
      }
    } catch (e) {
      ctx.feedback.toast('Could not fetch models: ' + e.message, 'bad');
    } finally {
      row.fetching = false;
      row.fetchText = EditableProviderCard.FETCH_TEXT;
    }
  }

  static async save(row, config, ctx) {
    config.endpoint = row.endpoint.trim();
    config.apiKey = row.apiKey.trim();
    config.selectedModel = row.selectedModel;
    try {
      await ctx.list.save();
      ctx.feedback.toast(`Provider "${config.name}" saved`, 'ok');
    } catch (e) {
      ctx.feedback.toast(`Could not save "${config.name}": ${e.message}`, 'bad');
      return;
    }
    ctx.pingChat();
    await ctx.list.render();
  }

  static async remove(config, ctx) {
    if (!(await Dialogs.confirm(`Remove provider "${config.name}"?`, { okLabel: 'Remove', danger: true }))) return;
    await ctx.list.remove(config.id);
    ctx.pingChat();
    await ctx.list.render();
  }
}
