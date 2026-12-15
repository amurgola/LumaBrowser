import GearTemplates from './GearTemplates.js';
import ChatIcons from '../ChatIcons.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class GearToolList {
  static MARKUP = '<div class="cm-gear-note" res="note" res-display="note"></div>'
    + '<div style="display:contents" res="groups" res-use="toolGroup" res-container></div>';

  static GROUP = '<div style="display:contents">'
    + '<div class="cm-gear-group" res-style="open ? \'open\' : \'\'" res-attr="{ title: description || null }" res-onclick="res.fold">'
    + '<input type="checkbox" res-prop="allOn" res-attr="{ indeterminate: some }" res-onclick="res.keepClick" res-onchange="res.flipGroup">'
    + '<span class="cm-gear-group-label" res-prop="label"></span>'
    + '<span class="cm-gear-group-count" res-prop="count"></span>'
    + `<span class="cm-gear-group-caret">${ChatIcons.chevron}</span></div>`
    + '<div class="cm-gear-group-tools" res-attr="{ hidden: !open }" res-prop="tools" res-use="gearRow:check"></div>'
    + '</div>';

  constructor(ctx) {
    this._ctx = ctx;
    this._view = null;
    this._unfolded = new Set();
  }

  async render(container) {
    const { state, api } = this._ctx;
    const view = this._mount(container);
    if (!state.toolCatalog) view.set({ note: 'Loading tools…' }).flush();
    try {
      const r = await api.chat.agentTools();
      if (r && r.success) state.toolCatalog = { groups: r.groups || [], disabled: r.disabled || [] };
    } catch (_) {}
    if (!view.isMounted || !container.isConnected) return;
    if (!state.toolCatalog) {
      view.set({ note: 'Tools aren’t available yet.' }).flush();
      return;
    }
    view.set({ note: '' });
    this._redraw();
    this._ctx.gear.fit();
  }

  setToolDisabled(name, disabled, opts) {
    const { state } = this._ctx;
    const set = new Set(state.disabledTools);
    if (disabled) set.add(name); else set.delete(name);
    state.disabledTools = [...set];
    if (!(opts && opts.defer)) this.persist();
  }

  persist() {
    const { api, state } = this._ctx;
    if (state.activeId && api.conv && api.conv.setDisabledTools) {
      try { api.conv.setDisabledTools(state.activeId, state.disabledTools); } catch (_) {}
    }
  }

  _mount(container) {
    if (this._view) this._view.unmount();
    this._unfolded.clear();
    this._view = new ResonantView({
      markup: GearToolList.MARKUP,
      templates: { ...GearTemplates.TEMPLATES, toolGroup: GearToolList.GROUP },
      state: { note: '', groups: [] },
      handlers: {
        fold: (group) => this._fold(group),
        keepClick: (_, event) => event.stopPropagation(),
        flipGroup: (group) => this._flipGroup(group),
        check: (row) => this._checkTool(row),
      },
    }).mount(container);
    return this._view;
  }

  _redraw() {
    if (this._view && this._view.isMounted) this._view.set({ groups: this._groups() }).flush();
  }

  _groups() {
    const catalog = this._ctx.state.toolCatalog;
    const globallyOff = new Set(catalog.disabled);
    return catalog.groups
      .map((group) => ({ group, tools: (group.tools || []).filter((t) => !globallyOff.has(t.name) || t.surfaceWhenDisabled) }))
      .filter(({ tools }) => tools.length)
      .map(({ group, tools }) => this._groupRow(group, tools, globallyOff));
  }

  _groupRow(group, tools, globallyOff) {
    const key = String(group.id || group.label);
    const on = tools.filter((t) => this._isOn(t, globallyOff)).length;
    return {
      key,
      label: group.label,
      description: group.description || '',
      open: this._unfolded.has(key),
      allOn: on === tools.length,
      some: on > 0 && on < tools.length,
      count: on + '/' + tools.length,
      tools: tools.map((t) => ({ key: t.name, id: t.name, label: t.label || t.name, on: this._isOn(t, globallyOff), title: '', classes: '' })),
    };
  }

  _isOn(t, globallyOff) {
    return !globallyOff.has(t.name) && !this._ctx.state.disabledTools.includes(t.name);
  }

  _fold(group) {
    if (this._unfolded.has(group.key)) this._unfolded.delete(group.key); else this._unfolded.add(group.key);
    this._redraw();
    this._ctx.gear.fit();
  }

  _flipGroup(group) {
    const enable = group.allOn;
    for (const row of group.tools) {
      if (enable) this._enableTool(row.id); else this.setToolDisabled(row.id, true, { defer: true });
    }
    this.persist();
    this._redraw();
  }

  _checkTool(row) {
    if (row.on) this._enableTool(row.id); else this.setToolDisabled(row.id, true, { defer: true });
    this.persist();
    this._redraw();
  }

  _enableTool(name) {
    const { state, api } = this._ctx;
    if (state.toolCatalog.disabled.includes(name)) {
      state.toolCatalog.disabled = state.toolCatalog.disabled.filter((n) => n !== name);
      try { if (api.chat.setGlobalToolEnabled) api.chat.setGlobalToolEnabled(name, true); } catch (_) {}
    }
    this.setToolDisabled(name, false, { defer: true });
  }
}
