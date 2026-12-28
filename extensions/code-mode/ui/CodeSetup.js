import CodeProjectsApi from './CodeProjectsApi.js';

export default class CodeSetup {
  static LOCATION_KEY = 'luma.code.projectsDir';

  constructor(registry, { projects = CodeProjectsApi, storage = window.localStorage } = {}) {
    this._registry = registry;
    this._projects = projects;
    this._storage = storage;
  }

  async open(api, ctx) {
    const initial = { kind: 'project', location: await this._startLocation() };
    return this._registry.openSchemaInline(ctx.setupSchema, {
      api,
      initial,
      host: ctx.setupHost ? ctx.setupHost() : null,
      resolve: (model) => this._resolve(model),
    });
  }

  async _resolve(model) {
    const task = CodeSetup._text(model.task);
    if (model.kind === 'build') return CodeSetup._buildSetup(task, CodeSetup._text(model.name));
    const projectPath = model.kind === 'new' ? await this._create(model) : await this._projects.open(CodeSetup._text(model.projectPath));
    return { kind: 'project', projectPath, task };
  }

  async _create(model) {
    const parentDir = CodeSetup._text(model.location);
    const projectPath = await this._projects.create({ name: CodeSetup._text(model.projectName), parentDir });
    this._rememberLocation(parentDir);
    return projectPath;
  }

  static _buildSetup(task, name) {
    return name ? { kind: 'build', task, name } : { kind: 'build', task };
  }

  async _startLocation() {
    const remembered = this._rememberedLocation();
    if (remembered) return remembered;
    try { return await this._projects.home(); } catch (_) { return ''; }
  }

  _rememberedLocation() {
    try { return this._storage.getItem(CodeSetup.LOCATION_KEY) || ''; } catch (_) { return ''; }
  }

  _rememberLocation(parentDir) {
    try { if (parentDir) this._storage.setItem(CodeSetup.LOCATION_KEY, parentDir); } catch (_) {}
  }

  static _text(value) {
    return value == null ? '' : String(value).trim();
  }
}
