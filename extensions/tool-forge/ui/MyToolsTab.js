import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiTemplates from '../../../core/llm-server/ui/js/templates/UiTemplates.js';
import ToolCodeEditor from './ToolCodeEditor.js';
import ToolEditView from './ToolEditView.js';
import ToolListView from './ToolListView.js';
import ToolSlotEditor from './ToolSlotEditor.js';

export default class MyToolsTab {
  static CSS_ID = 'tf-css';
  static CSS_HREF = '/llm-ui/ext/tool-forge/setup-ui.css';
  static RESULT_PREVIEW_CHARS = 600;
  static NOTICE_CLASS = 'tf-notice';

  static MARKUP = '<div class="luma-error" res="loadError" res-display="loadError"></div>'
    + '<div res-display="!loadError && mode === \'list\'">' + ToolListView.MARKUP + '</div>'
    + '<div res="editing" res-use="toolEdit"></div>';

  constructor(el, api) {
    this._el = el;
    this._api = api;
    this._editing = null;
    this._editor = new ToolCodeEditor();
    this._view = new ResonantView({
      markup: MyToolsTab.MARKUP,
      templates: { ...ToolListView.TEMPLATES, ...ToolEditView.TEMPLATES },
      state: { loadError: '', mode: 'list', encryptionAvailable: true, listNotices: [], tools: [], editing: [] },
      handlers: this._handlers(),
    });
  }

  mount() {
    MyToolsTab._injectCss();
    this._el.classList.add('luma-setup');
    this._view.mount(this._el);
    return this.refresh();
  }

  settled() {
    return this._view.settled();
  }

  async refresh() {
    try {
      const r = await this._inv('list');
      this._view.set({
        loadError: '',
        tools: ((r && r.tools) || []).map((tool) => ToolListView.row(tool)),
        encryptionAvailable: !!(r && r.encryptionAvailable),
      });
    } catch (e) {
      this._view.set({ loadError: 'Failed to load tools: ' + e.message });
    }
  }

  async openEditor(name) {
    let full;
    try {
      full = (await this._inv('get', { name })).tool;
    } catch (e) {
      this._notice({ kind: 'bad', text: 'Could not open tool: ' + e.message });
      return;
    }
    this._editing = full;
    this._view.set({ mode: 'edit', listNotices: [], editing: [ToolEditView.row(full, full.lastTest && full.lastTest.ok)] });
    this._view.flush();
    await this._mountEditor();
  }

  closeEditor() {
    this._editor.dispose();
    this._editing = null;
    this._view.set({ mode: 'list', editing: [] });
    return this.refresh();
  }

  async saveTool() {
    try {
      const res = await this._saveDraft();
      if (res && res.success) this._notice({ kind: 'ok', text: 'Saved as a draft (v' + res.version + '). Test it, then publish.' });
    } catch (e) {
      this._notice({ kind: 'bad', text: e.message });
    }
  }

  async testTool() {
    const args = this._testArgs();
    if (!args) return;
    try {
      const saved = await this._saveDraft();
      if (!saved || !saved.success) return;
      const res = await this._inv('test', { name: this._editing.name, args: args.value });
      this._row().canPublish = !!res.success;
      this._notice(res.success
        ? { kind: 'ok', title: 'Test passed', lines: [MyToolsTab._truncate(res.result, MyToolsTab.RESULT_PREVIEW_CHARS)] }
        : { kind: 'bad', title: 'Test failed', lines: [res.error || 'unknown error'] });
    } catch (e) {
      this._notice({ kind: 'bad', text: e.message });
    }
  }

  async publishTool() {
    try {
      const res = await this._inv('publish', { name: this._editing.name });
      if (res.success) {
        this._editing = { ...this._editing, status: 'published' };
        Object.assign(this._row(), ToolListView.status('published'));
        this._notice({ kind: 'ok', text: 'Published and enabled. The chat can call it now; the gear panel toggles it per chat.' });
      } else {
        this._notice({ kind: 'bad', text: res.error || 'Publish failed' });
      }
    } catch (e) {
      this._notice({ kind: 'bad', text: e.message });
    }
  }

  async saveSettings() {
    try {
      await this._inv('config.set', { name: this._editing.name, values: ToolEditView.collectSettings(this._row()) });
      this._notice({ kind: 'ok', text: 'Saved configuration.' });
      await this._reloadConfig();
    } catch (e) {
      this._notice({ kind: 'bad', text: e.message });
    }
  }

  async exportTool(name) {
    this._notice(null);
    try {
      const r = await this._inv('export', { name });
      if (r.canceled) return;
      this._notice({ kind: 'ok', text: 'Exported to ' + r.filePath });
    } catch (e) {
      this._notice({ kind: 'bad', text: 'Export failed: ' + e.message });
    }
  }

  async importTool() {
    this._notice(null);
    try {
      const r = await this._inv('import');
      if (r.canceled) return;
      this._notice({ kind: r.warnings && r.warnings.length ? 'warn' : 'ok', title: 'Imported "' + r.name + '"', lines: r.warnings || [] });
    } catch (e) {
      this._notice({ kind: 'bad', text: 'Import failed: ' + e.message });
    }
    await this.refresh();
  }

  async deleteTool(name) {
    if (!(await Dialogs.confirm('Delete the tool "' + name + '"? This removes its code and configuration.'))) return;
    try {
      await this._inv('delete', { name });
      this._notice({ kind: 'ok', text: 'Deleted "' + name + '".' });
      await this.refresh();
    } catch (e) {
      this._notice({ kind: 'bad', text: 'Delete failed: ' + e.message });
    }
  }

  _handlers() {
    return {
      importTool: () => this.importTool(),
      edit: (row) => this.openEditor(row.name),
      exportTool: (row) => this.exportTool(row.name),
      deleteTool: (row) => this.deleteTool(row.name),
      dismissNotice: () => this._notice(null),
      back: () => this.closeEditor(),
      saveSettings: () => this.saveSettings(),
      test: () => this.testTool(),
      save: () => this.saveTool(),
      publish: () => this.publishTool(),
      addSlot: (row) => row.slots.push(ToolSlotEditor.newRow()),
      removeSlot: (slot) => this._removeSlot(slot),
    };
  }

  _removeSlot(slot) {
    const slots = this._row().slots;
    const index = slots.findIndex((candidate) => candidate.key === slot.key);
    if (index >= 0) slots.splice(index, 1);
  }

  _row() {
    return this._view.state.editing[0];
  }

  _notice(notice) {
    const notices = notice ? [UiTemplates.notice(notice, { cls: MyToolsTab.NOTICE_CLASS })] : [];
    if (this._view.state.mode === 'edit' && this._row()) this._row().notices = notices;
    else this._view.set({ listNotices: notices });
  }

  async _inv(action, payload) {
    const r = await this._api.invoke(action, payload);
    if (!r || !r.success) throw new Error((r && r.error) || (action + ' failed'));
    return r.result;
  }

  async _saveDraft() {
    let patch;
    try {
      patch = ToolEditView.collectPatch(this._row(), this._currentCode());
    } catch (e) {
      this._notice({ kind: 'bad', text: e.message });
      return null;
    }
    const res = await this._inv('save', { name: this._editing.name, patch });
    if (res.success) {
      this._editing = { ...this._editing, ...patch, status: 'draft', version: res.version };
      Object.assign(this._row(), ToolListView.status('draft'), { canPublish: false });
    } else {
      this._notice({ kind: 'bad', text: res.error || 'Save failed', lines: (res.diagnostics || []).map(MyToolsTab._diagnostic) });
    }
    return res;
  }

  _testArgs() {
    const text = String(this._row().testArgs || '').trim();
    if (!text) return { value: {} };
    try {
      return { value: JSON.parse(text) };
    } catch (e) {
      this._notice({ kind: 'bad', text: 'Test args are not valid JSON: ' + e.message });
      return null;
    }
  }

  async _reloadConfig() {
    try {
      const tool = (await this._inv('get', { name: this._editing.name })).tool;
      this._editing = { ...this._editing, config: tool.config };
      ToolEditView.refreshSettings(this._row(), this._editing);
    } catch (_) {}
  }

  _currentCode() {
    const code = this._editor.value();
    return code !== null ? code : (this._editing.code || '');
  }

  async _mountEditor() {
    const host = this._el.querySelector('[data-tf-editor]');
    if (!host) return;
    const mounted = await this._editor.mount(host, this._editing, () => this._view.state.mode === 'edit');
    if (!mounted && this._row()) this._row().editorFailed = true;
  }

  static _diagnostic(d) {
    return (d.line ? 'L' + d.line + ': ' : '') + (d.message || '');
  }

  static _truncate(s, n) {
    const str = String(s == null ? '' : s);
    return str.length > n ? str.slice(0, n) + '…' : str;
  }

  static _injectCss() {
    if (document.getElementById(MyToolsTab.CSS_ID)) return;
    const link = document.createElement('link');
    link.id = MyToolsTab.CSS_ID;
    link.rel = 'stylesheet';
    link.href = MyToolsTab.CSS_HREF;
    document.head.appendChild(link);
  }
}
