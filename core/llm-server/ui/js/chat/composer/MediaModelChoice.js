import ComposerTemplates from './ComposerTemplates.js';
import ImageDefaultsMarkup from '../../image-setup/ImageDefaultsMarkup.js';
import ImageTunePanel from '../../image-setup/ImageTunePanel.js';
import ModelTree from '../../models/ModelTree.js';
import ModelTreeOptions from '../../models/ModelTreeOptions.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class MediaModelChoice {
  static META_KEY = 'mediaModels';

  static MARKUP = '<div class="cm-gear-sec">Media models <span class="cm-gear-sub">for this chat</span></div>'
    + '<div style="display:contents" res="rows" res-use="mediaRow" res-container></div>';

  static ROW = '<label class="cm-gear-field" res-attr="{ title: title }"><span res-prop="label"></span>'
    + '<select res-prop="value" res-options="options" res-onchange="res.pick" res-attr="{ disabled: remote, \'data-media-job\': remote ? null : job }"></select>'
    + ComposerTemplates.TUNE_BUTTON
    + '</label>';

  static JOBS = [
    { job: 'image', field: 'modelId', group: 'gen', role: 'generate', label: 'Image', noDefault: 'none', hint: 'The model that draws this chat\'s images.' },
    { job: 'edit', field: 'editModelId', group: 'edit', role: 'edit', label: 'Image editor', noDefault: 'the image model', hint: 'The model that edits images in this chat.' },
    { job: 'video', field: 'videoModelId', group: 'video', role: 'video', label: 'Video', noDefault: 'none', hint: 'The model that renders this chat\'s videos.' },
  ];

  constructor(ctx) {
    this._ctx = ctx;
  }

  available() {
    const api = this._ctx.api;
    return !!(api && api.image && typeof api.image.getModelsView === 'function' && api.conv && api.conv.meta);
  }

  async restore(conversationId) {
    const { state, api } = this._ctx;
    state.mediaModels = null;
    if (!conversationId || !this.available()) return;
    try {
      const r = await api.conv.meta.get(conversationId);
      if (r && r.success) state.mediaModels = { ...((r.meta && r.meta.data && r.meta.data[MediaModelChoice.META_KEY]) || {}) };
    } catch (_) {}
  }

  async render(holder, binding = this._conversationBinding()) {
    if (!this.available()) return;
    const engine = await this._loadEngine();
    if (!engine) return;
    const jobs = MediaModelChoice.JOBS.filter((spec) => !Array.isArray(binding.jobs) || binding.jobs.includes(spec.job));
    const rows = jobs.map((spec) => this._row(spec, engine, binding)).filter(Boolean);
    if (!rows.length) return;
    new ResonantView({
      markup: MediaModelChoice.MARKUP,
      templates: { mediaRow: MediaModelChoice.ROW },
      state: { rows },
      handlers: {
        pick: (row) => binding.pick(row.job, row.value),
        tune: (row, event) => this._tune(row, event, engine.defaults),
      },
    }).mount(holder).flush();
  }

  _conversationBinding() {
    return { picks: () => this._ctx.state.mediaModels || {}, pick: (job, id) => this._pick(job, id) };
  }

  async _loadEngine() {
    const image = this._ctx.api.image;
    try {
      const [enabled, defaults, view] = await Promise.all([image.getEnabled(), image.getDefaults(), image.getModelsView()]);
      if (enabled !== true || !defaults || !defaults.runtimeId) return null;
      const models = (view && view.scan && view.scan.models) || [];
      return { defaults, groups: ImageDefaultsMarkup.modelGroups(models), remote: await this._remoteServers() };
    } catch (_) {
      return null;
    }
  }

  async _remoteServers() {
    const image = this._ctx.api.image;
    const remote = {};
    if (typeof image.getServerConfigs !== 'function') return remote;
    try {
      const configs = await image.getServerConfigs();
      for (const [role, id] of Object.entries((configs && configs.active) || {})) {
        const server = ((configs && configs.servers) || []).find((s) => s && s.id === id);
        if (server && server.location === 'remote') remote[role] = server.name || 'a paired computer';
      }
    } catch (_) {}
    return remote;
  }

  _row(spec, engine, binding) {
    const remoteName = engine.remote[spec.role];
    const models = engine.groups[spec.group] || [];
    if (!remoteName && !models.length) return null;
    const tuneTitle = 'Tune the ' + spec.label.toLowerCase() + ' model';
    const row = { key: spec.job, job: spec.job, field: spec.field, label: spec.label, tuneTitle };
    if (remoteName) {
      return { ...row, title: 'Runs on ' + remoteName + ', which chooses the model.', value: '', options: [{ value: '', label: remoteName }], remote: true, canTune: false };
    }
    const picked = (binding.picks() || {})[spec.job];
    return {
      ...row,
      title: spec.hint,
      value: models.some((m) => m.id === picked) ? picked : '',
      options: MediaModelChoice._options(spec, models, engine.defaults),
      remote: false,
      canTune: ImageTunePanel.available(this._ctx.api.image),
    };
  }

  _tune(row, event, defaults) {
    event.preventDefault();
    event.stopPropagation();
    const id = row.value || defaults[row.field];
    if (!id) return;
    if (this._ctx.popovers && this._ctx.popovers.closeAll) this._ctx.popovers.closeAll();
    new ImageTunePanel({ imageApi: this._ctx.api.image, root: this._ctx.root || document.body }).open(id);
  }

  static _options(spec, models, defaults) {
    const current = models.find((m) => m.id === defaults[spec.field]);
    return [{ value: '', label: 'Default (' + (current ? MediaModelChoice._name(current) : spec.noDefault) + ')' }]
      .concat(ModelTreeOptions.entries(models, (m, name) => ({ value: m.id, label: name }), ModelTreeOptions.FULL_NAMES));
  }

  static _name(model) {
    return ModelTree.label(model);
  }

  _pick(job, id) {
    const { state } = this._ctx;
    const next = { ...(state.mediaModels || {}) };
    if (id) next[job] = id;
    else delete next[job];
    state.mediaModels = next;
    this._persist();
  }

  async _persist() {
    const { state, api } = this._ctx;
    const id = state.activeId;
    if (!id) return;
    try {
      const r = await api.conv.meta.get(id);
      const data = (r && r.success && r.meta && r.meta.data) || {};
      await api.conv.meta.set(id, { data: { ...data, [MediaModelChoice.META_KEY]: state.mediaModels } });
    } catch (_) {}
  }
}
