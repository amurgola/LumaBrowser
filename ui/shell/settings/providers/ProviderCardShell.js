export default class ProviderCardShell {
  static CHEVRON = '<svg class="gs-chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M4 2.5l4 3.5-4 3.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  static HEAD = '<summary class="provider-card-header" res-onclick="res.toggleCard">'
    + ProviderCardShell.CHEVRON
    + '<span class="provider-card-name" res-prop="name"></span>'
    + '<span class="provider-card-meta" res-prop="meta" res-attr="{ title: meta }"></span>'
    + '<span class="provider-card-status" res-prop="status" res-style="ok ? \'configured\' : \'\'"></span>'
    + '</summary>';

  static template(body) {
    return `<details class="provider-card" res-attr="{ open: open }">${ProviderCardShell.HEAD}<div class="provider-card-body">${body}</div></details>`;
  }

  static row(config, kind, { name, meta = '', status = '', ok = true }, open) {
    return {
      key: config.id || config.name,
      id: config.id || config.name,
      kind,
      open: open === true,
      name: name || '',
      meta: meta || '',
      status: status || '',
      ok: ok !== false,
    };
  }

  static modelOptions(models, labelOf = (model) => model.luma_label || model.id) {
    return (models || []).map((model) => ({ value: model.id, label: labelOf(model) }));
  }
}
