export default class SlotModelOptions {
  static DEFAULT_LABEL = 'Use active provider (default)';
  static UNAVAILABLE_PREFIX = 'Unavailable: ';
  static SEPARATOR = '::';

  static options(models, slotConfig) {
    const rows = Array.isArray(models) ? models : [];
    const options = [{ value: '', label: SlotModelOptions.DEFAULT_LABEL }]
      .concat(rows.map((row) => ({ value: SlotModelOptions._value(row.providerId, row.modelId), label: row.label })));
    if (SlotModelOptions.isMissing(rows, slotConfig)) {
      options.push({ value: SlotModelOptions.valueOf(slotConfig), label: SlotModelOptions.UNAVAILABLE_PREFIX + slotConfig.model, disabled: true });
    }
    return options;
  }

  static selected(options, slotConfig) {
    const chosen = SlotModelOptions.valueOf(slotConfig);
    return options.some((option) => option.value === chosen) ? chosen : '';
  }

  static isMissing(models, slotConfig) {
    if (!slotConfig || slotConfig.explicit !== true || !slotConfig.provider || !slotConfig.model) return false;
    return !(models || []).some((row) => row.providerId === slotConfig.provider && row.modelId === slotConfig.model);
  }

  static labelFor(models, slotConfig) {
    const row = (models || []).find((m) => m.providerId === slotConfig.provider && m.modelId === slotConfig.model);
    if (row && row.label) return row.label;
    return SlotModelOptions.isMissing(models, slotConfig) ? SlotModelOptions.UNAVAILABLE_PREFIX + slotConfig.model : slotConfig.model;
  }

  static valueOf(slotConfig) {
    return slotConfig && slotConfig.provider && slotConfig.model ? SlotModelOptions._value(slotConfig.provider, slotConfig.model) : '';
  }

  static parse(value) {
    const [provider, ...rest] = String(value || '').split(SlotModelOptions.SEPARATOR);
    const model = rest.join(SlotModelOptions.SEPARATOR);
    return provider && model ? { provider, model } : null;
  }

  static _value(providerId, modelId) {
    return `${providerId}${SlotModelOptions.SEPARATOR}${modelId}`;
  }
}
