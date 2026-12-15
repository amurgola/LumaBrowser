import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';
import SettingsListTemplates from './SettingsListTemplates.js';

export default class ToolGroupsView {
  static MARKUP = '<div res="groups" res-use="toolGroup" res-empty="noTools"></div>';

  static GROUP = '<div class="gs-item-card gs-tool-group">'
    + '<div class="gs-tool-group-head">'
    + '<input type="checkbox" res-prop="all" res-onchange="res.toggleGroup" '
    + 'res-attr="{ disabled: allLocked, title: allLocked ? \'Always on\' : \'Turn every tool in this group on or off\', indeterminate: partial }">'
    + '<div class="gs-tool-group-text" res-onclick="res.toggleOpen">'
    + '<div class="gs-tool-group-name" res-prop="label"></div>'
    + '<div class="gs-tool-group-desc" res-prop="description" res-display="description"></div>'
    + '</div>'
    + '<span class="luma-badge gs-tool-count" title="Tools on" res-prop="countText"></span>'
    + SettingsListTemplates.button({ labelProp: 'toggleText', on: 'toggleOpen' }).replace('gs-copy-btn', 'gs-copy-btn btn-sm')
    + '</div>'
    + '<div class="gs-tool-list" res-display="open" res-prop="tools" res-use="toolItem"></div>'
    + '</div>';

  static TOOL = '<label class="luma-check gs-tool-item">'
    + '<input type="checkbox" res-prop="on" res-onchange="res.toggleTool" res-attr="{ disabled: locked, title: locked ? \'Always on\' : null }">'
    + '<span res-prop="label"></span>'
    + '<span class="gs-endpoint-desc" res-prop="hint" res-attr="{ title: hint }"></span>'
    + '</label>';

  static _mounts = new WeakMap();

  static render(container, groups, onSet, opts = {}) {
    if (!container) return;
    const mount = ToolGroupsView._mountOn(container, opts.emptyText);
    mount.list = Array.isArray(groups) ? groups : [];
    mount.onSet = onSet;
    if (opts.expanded) mount.expanded = opts.expanded;
    mount.onChange = opts.onChange;
    ToolGroupsView._draw(mount);
  }

  static countText(groups, onSet) {
    let total = 0;
    let active = 0;
    for (const g of (groups || [])) for (const t of (g.tools || [])) {
      total += 1;
      if (onSet.has(t.name)) active += 1;
    }
    if (!total) return 'None available';
    if (active === total) return `All ${total} on`;
    if (!active) return 'All off';
    return `${active} of ${total} on`;
  }

  static _mountOn(container, emptyText) {
    const existing = ToolGroupsView._mounts.get(container);
    if (existing) return existing;
    const mount = { view: null, list: [], onSet: new Set(), expanded: new Set(), onChange: null };
    mount.view = new ResonantView({
      markup: ToolGroupsView.MARKUP,
      templates: {
        toolGroup: ToolGroupsView.GROUP,
        toolItem: ToolGroupsView.TOOL,
        noTools: UiParts.empty(emptyText || 'No tools available', { plain: true }),
      },
      state: { groups: [] },
      handlers: {
        toggleGroup: (row) => ToolGroupsView._toggleGroup(mount, row),
        toggleTool: (tool) => ToolGroupsView._toggleTool(mount, tool),
        toggleOpen: (row) => ToolGroupsView._toggleOpen(mount, row),
      },
    }).mount(container);
    ToolGroupsView._mounts.set(container, mount);
    return mount;
  }

  static _draw(mount) {
    mount.view.set({ groups: mount.list.map((group) => ToolGroupsView._row(group, mount.onSet, mount.expanded.has(group.id))) });
    mount.view.flush();
  }

  static _row(group, onSet, open) {
    const tools = Array.isArray(group.tools) ? group.tools : [];
    const onCount = tools.filter((tool) => onSet.has(tool.name)).length;
    const all = tools.length > 0 && onCount === tools.length;
    return {
      key: group.id,
      id: group.id,
      label: group.label || group.id,
      description: group.description || '',
      countText: `${onCount}/${tools.length}`,
      all,
      partial: !all && onCount > 0,
      allLocked: tools.length > 0 && tools.every((tool) => tool.locked),
      open,
      toggleText: open ? 'Hide' : 'Customize',
      tools: tools.map((tool) => ({
        key: tool.name,
        name: tool.name,
        label: tool.label || tool.name,
        hint: tool.hint != null ? tool.hint : tool.name,
        on: onSet.has(tool.name),
        locked: tool.locked === true,
      })),
    };
  }

  static _toggleGroup(mount, row) {
    const group = mount.list.find((candidate) => candidate.id === row.id);
    if (!group) return;
    for (const tool of (group.tools || [])) {
      if (row.all || tool.locked) mount.onSet.add(tool.name); else mount.onSet.delete(tool.name);
    }
    ToolGroupsView._changed(mount);
  }

  static _toggleTool(mount, tool) {
    if (tool.on) mount.onSet.add(tool.name); else mount.onSet.delete(tool.name);
    ToolGroupsView._changed(mount);
  }

  static _toggleOpen(mount, row) {
    if (mount.expanded.has(row.id)) mount.expanded.delete(row.id); else mount.expanded.add(row.id);
    ToolGroupsView._draw(mount);
  }

  static _changed(mount) {
    ToolGroupsView._draw(mount);
    if (typeof mount.onChange === 'function') mount.onChange(mount.onSet);
  }
}
