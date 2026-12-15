export default class DefaultsForm {
  static read(values) {
    const value = (id) => (values[id] == null ? '' : values[id]);
    const ctx = value('defaultContextSelect');
    const payload = {
      modelPath: value('defaultModelSelect') || null,
      contextSize: ctx ? Number(ctx) : null,
      ...DefaultsForm.thinking(value('defaultReasoningEffort') || 'default'),
    };
    DefaultsForm._optional(values, payload);
    return payload;
  }

  static changes(rendered, current) {
    const patch = {};
    for (const key of Object.keys(current)) {
      if (JSON.stringify(current[key]) !== JSON.stringify((rendered || {})[key])) patch[key] = current[key];
    }
    return patch;
  }

  static thinking(position) {
    const noThink = position === 'off';
    return { noThink, reasoningEffort: noThink ? 'default' : position };
  }

  static _optional(values, payload) {
    if ('defaultGroupRouter' in values) payload.groupRouter = values.defaultGroupRouter === true;
    if ('defaultGroupRouterPin' in values) payload.groupRouterPinRam = values.defaultGroupRouterPin === true;
    DefaultsForm._helper(values, payload);
  }

  static _helper(values, payload) {
    if (!('defaultHelperModel' in values)) return;
    const helper = { enabled: values.defaultHelperModel === true };
    if ('defaultHelperModelSelect' in values) helper.modelPath = values.defaultHelperModelSelect || '';
    if ('defaultHelperContext' in values) helper.contextSize = values.defaultHelperContext ? Number(values.defaultHelperContext) : null;
    payload.helperModel = helper;
  }
}
