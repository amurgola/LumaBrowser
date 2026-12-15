import CopyButton from '../CopyButton.js';
import SettingsListTemplates from '../SettingsListTemplates.js';
import ProviderCardShell from './ProviderCardShell.js';

export default class ManagedProviderCard {
  static NOT_SET = 'not set';

  static COPY = 'Copy';

  static TEMPLATE = ProviderCardShell.template('<div class="form-help">'
    + 'Your local model server. The model picked here is the one it loads next, for the chat and for anything '
    + 'set to use the local server; runtimes and launch settings are set up in the LLM tab.</div>'
    + ManagedProviderCard._valueGroup('Endpoint', 'endpoint', 'Copy endpoint')
    + '<div class="form-group" res-display="hasModels">'
    + '<label class="form-label">Model</label>'
    + '<select class="form-select" data-field="selectedModel" aria-label="Local model" res-prop="selectedModel" '
    + 'res-options="modelOptions" res-onchange="res.pickManagedModel"></select></div>'
    + '<div res-display="!hasModels">' + ManagedProviderCard._valueGroup('Model', 'model', 'Copy model') + '</div>'
    + '<div class="form-help provider-runtime-id" res-display="runtimeId">Runtime: <code res-prop="runtimeId"></code></div>');

  static row(config, open) {
    const models = ManagedProviderCard._models(config);
    return {
      ...ProviderCardShell.row(config, 'managed', ManagedProviderCard.parts(config), open),
      endpoint: config.endpoint || '',
      endpointText: config.endpoint || ManagedProviderCard.NOT_SET,
      endpointCopyLabel: ManagedProviderCard.COPY,
      hasModels: models.length > 0,
      selectedModel: config.selectedModel || '',
      modelOptions: ProviderCardShell.modelOptions(models),
      model: '',
      modelText: ManagedProviderCard.NOT_SET,
      modelCopyLabel: ManagedProviderCard.COPY,
      runtimeId: config.managedRuntimeId || '',
    };
  }

  static parts(config) {
    return {
      name: config.name || 'Local LLM Server',
      meta: config.selectedModel || 'No model selected',
      status: 'Auto-managed',
      ok: true,
    };
  }

  static _models(config) {
    if (Array.isArray(config.models) && config.models.length) return config.models;
    return config.selectedModel ? [{ id: config.selectedModel }] : [];
  }

  static async pickModel(config, model, ctx) {
    config.selectedModel = model;
    try {
      const saved = await ctx.list.save();
      if (saved && saved.success === false) throw new Error(saved.error || 'save failed');
      ctx.log.add(`Local model set to ${ManagedProviderCard._labelOf(config, model)}`, 'success');
      ctx.pingChat();
    } catch (e) {
      ctx.log.add(`Could not change the local model: ${e.message}`, 'error');
    }
    await ctx.list.render();
  }

  static copy(row, valueProp) {
    const value = row[valueProp];
    if (value) CopyButton.flash(row, `${valueProp}CopyLabel`, value);
  }

  static _valueGroup(label, valueProp, copyTitle) {
    const handler = `copy${valueProp[0].toUpperCase()}${valueProp.slice(1)}`;
    return '<div class="form-group">'
      + `<label class="form-label">${label}</label>`
      + '<div class="gs-inline-controls">'
      + `<span class="gs-url-display provider-managed-value" res-prop="${valueProp}Text"></span>`
      + SettingsListTemplates.button({ labelProp: `${valueProp}CopyLabel`, on: handler, attrs: `title: '${copyTitle}', disabled: !${valueProp}` })
      + '</div></div>';
  }

  static _labelOf(config, modelId) {
    const hit = (config.models || []).find((m) => m.id === modelId);
    return (hit && hit.luma_label) || modelId;
  }
}
