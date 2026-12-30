import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import SettingsListTemplates from './SettingsListTemplates.js';
import DeleteArming from './passwords/DeleteArming.js';
import PasswordsTemplates from './passwords/PasswordsTemplates.js';

export default class SearchEngineList {
  static HOST_ID = 'gsEngineSection';

  static FAILURE = 'Could not save this search engine.';

  static EMPTY_EDITOR = { open: false, id: null, name: '', url: '', nameError: '', urlError: '' };

  constructor() {
    this._engines = [];
    this._removing = new DeleteArming({ onChange: () => this._render() });
    this._view = new ResonantView({
      templates: PasswordsTemplates.TEMPLATES,
      state: { engineRows: [], editor: { ...SearchEngineList.EMPTY_EDITOR } },
      handlers: {
        add: () => this._openEditor(null),
        cancel: () => this._closeEditor(),
        save: (_, event) => { event.preventDefault(); return this._save(); },
        action: (entry) => this._act(entry),
      },
    });
  }

  mount() {
    const host = document.getElementById(SearchEngineList.HOST_ID);
    if (host) this._view.mount(host);
  }

  show(engines) {
    this._engines = engines.filter((engine) => engine.custom);
    this._render();
  }

  _render() {
    if (!this._view.isMounted) return;
    this._view.set({ engineRows: this._engines.map((engine) => this._row(engine)) });
  }

  _row(engine) {
    return PasswordsTemplates.row({
      id: engine.id,
      site: engine.name,
      userCode: engine.url,
      hasSecret: false,
      actions: [
        SettingsListTemplates.action('edit', 'Edit', engine.id),
        SettingsListTemplates.action('remove', this._removing.isArmed(engine.id) ? 'Confirm' : 'Remove', engine.id),
      ],
    });
  }

  async _act(entry) {
    const id = entry.target;
    if (entry.id === 'edit') { this._openEditor(this._engines.find((engine) => engine.id === id)); return; }
    if (!this._removing.confirm(id)) return;
    if (this._view.state.editor.id === id) this._closeEditor();
    await window.browserSettingsAPI.removeSearchEngine(id);
  }

  _openEditor(engine) {
    const { id = null, name = '', url = '' } = engine || {};
    this._view.set({ editor: { ...SearchEngineList.EMPTY_EDITOR, open: true, id, name, url } }).flush();
    document.getElementById('gsEngineName').focus();
  }

  _closeEditor() {
    this._view.set({ editor: { ...SearchEngineList.EMPTY_EDITOR } });
  }

  async _save() {
    const { id, name, url } = this._view.state.editor;
    let result;
    try { result = await window.browserSettingsAPI.saveSearchEngine({ id, name, url }); } catch (_) { result = null; }
    if (result && result.success) { this._closeEditor(); return; }
    const errors = (result && result.errors) || { url: SearchEngineList.FAILURE };
    Object.assign(this._view.state.editor, { nameError: errors.name || '', urlError: errors.url || '' });
  }
}
