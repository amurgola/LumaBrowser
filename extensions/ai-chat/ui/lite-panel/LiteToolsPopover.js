export default class LiteToolsPopover {
  static LOADING = 'Loading tools...';
  static UNAVAILABLE = 'Tools are not available yet.';
  static NONE = 'No tools are enabled for this install.';

  constructor({ view, api, getDisabled, onToggle }) {
    this._view = view;
    this._api = api;
    this._getDisabled = getDisabled;
    this._onToggle = onToggle;
    this._catalog = null;
  }

  isOpen() {
    return this._view.state.toolsOpen === true;
  }

  toggle() {
    const open = !this.isOpen();
    if (open) this.load();
    this._view.set({ toolsOpen: open }).flush();
  }

  close() {
    if (this.isOpen()) this._view.set({ toolsOpen: false }).flush();
  }

  toggled(entry) {
    this._onToggle(entry.name, entry.enabled);
  }

  refreshIfOpen() {
    if (this.isOpen()) this.render();
  }

  async load() {
    if (!this._catalog) this._note(LiteToolsPopover.LOADING);
    await this._fetchCatalog();
    if (!this._catalog) {
      this._note(LiteToolsPopover.UNAVAILABLE);
      return;
    }
    this.render();
  }

  render() {
    if (!this._catalog) return;
    const entries = LiteToolsPopover.entries(this._catalog, this._getDisabled());
    this._view.set({ toolEntries: entries.length ? entries : [LiteToolsPopover._noteEntry(LiteToolsPopover.NONE)] });
    this._view.flush();
  }

  static entries(catalog, disabled) {
    const globallyOff = new Set(catalog.disabled);
    const off = new Set(disabled);
    const entries = [];
    for (const group of catalog.groups) {
      const tools = (group.tools || []).filter((t) => !globallyOff.has(t.name));
      if (!tools.length) continue;
      entries.push({ key: `group:${group.id}`, kind: 'group', label: group.label || group.id });
      for (const tool of tools) entries.push({ key: `tool:${tool.name}`, kind: 'tool', name: tool.name, label: tool.label || tool.name, enabled: !off.has(tool.name) });
    }
    return entries;
  }

  _note(text) {
    this._view.set({ toolEntries: [LiteToolsPopover._noteEntry(text)] });
  }

  static _noteEntry(text) {
    return { key: `note:${text}`, kind: 'note', text };
  }

  async _fetchCatalog() {
    try {
      const r = await this._api.chat.agentTools();
      if (r && r.success) this._catalog = { groups: r.groups || [], disabled: r.disabled || [] };
    } catch (_) {}
  }
}
