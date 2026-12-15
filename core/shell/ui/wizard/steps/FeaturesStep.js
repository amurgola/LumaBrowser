import WizardStepView from './WizardStepView.js';

export default class FeaturesStep extends WizardStepView {
  static ID = 'features';

  render() {
    if (this._w.extensions.length === 0) {
      this._renderLoading();
      return;
    }
    this._show({
      title: 'Pick your features',
      desc: 'Turn on what you\'ll use. Each one can be toggled again later under Settings → Extensions.',
      sections: [{ key: 'features', kind: 'features', rows: this._rows() }],
    });
    this._rerenderWhenAddonsLoad();
  }

  _renderLoading() {
    this._show({ title: 'Loading feature list…', desc: 'Discovering installed extensions.' });
    this._w.extensionsReady.then(() => {
      if (this._isCurrent('features')) this.render();
    });
  }

  _rerenderWhenAddonsLoad() {
    if (this._addonsWatched) return;
    this._addonsWatched = true;
    this._w.addonsReady.then(() => {
      if (this._isCurrent('features')) this.render();
    });
  }

  _rows() {
    const installed = this._w.extensions.filter((ext) => !ext.debugOnly).map((ext) => ({ ext, meta: FeaturesStep._installedMeta(ext) }));
    const addons = this._w.addons.entries().map((ext) => ({ ext, meta: 'Downloads when you finish' }));
    return [...installed, ...addons]
      .sort((a, b) => a.ext.name.localeCompare(b.ext.name))
      .map(({ ext, meta }) => this._row(ext, meta));
  }

  static _installedMeta(ext) {
    const missing = (ext.dependencies || []).filter((d) => d.isRequired && !d.installed).map((d) => d.name).join(', ');
    return missing ? `Missing: ${missing}` : 'Dependencies OK';
  }

  _row(ext, meta) {
    return {
      key: ext.id,
      id: ext.id,
      name: ext.name,
      desc: ext.description || 'No description',
      meta: `${meta} · v${ext.version}`,
      on: this._state.extensionOverrides.get(ext.id) === true,
      run: (row) => this._toggle(row.id, row.on === true),
    };
  }

  _toggle(id, on) {
    this._state.extensionOverrides.set(id, on);
    this._w.rebuildSteps();
    this._w.renderFooter();
  }
}
