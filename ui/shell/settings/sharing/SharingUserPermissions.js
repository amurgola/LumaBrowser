import ModelTreeOptions from '../../../../core/llm-server/ui/js/models/ModelTreeOptions.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import SettingsListTemplates from '../SettingsListTemplates.js';
import ToolGroupsView from '../ToolGroupsView.js';

export default class SharingUserPermissions {
  static FLAG_LABELS = {
    shareLocalLlm: 'Local LLM',
    shareRemoteLlms: 'Remote-setup LLMs',
    shareImageGen: 'Image generation',
    shareImageEdit: 'Image editor',
    shareVideoGen: 'Video generation',
    shareGpus: 'GPUs for distributed inference',
    shareAgents: 'Custom agents',
    shareVoice: 'Voice',
    shareNotifications: 'Notifications',
    shareDashboard: 'Dashboard and settings',
    shareConversations: 'Conversations',
  };
  static LISTS = [
    { field: 'llms', label: 'Chat models', empty: 'No chat models to choose from.' },
    { field: 'imageModels', label: 'Image and video models', empty: 'No image or video models installed.' },
  ];
  static TOOLS_EMPTY = 'No tools are available to shared clients. Enable some under API & MCP first.';

  static EDITOR = '<div class="gs-user-perms">'
    + '<p class="gs-row-help">Anything left on Inherit follows the master settings above, including later changes to them.</p>'
    + '<div class="gs-choice-list gs-user-perm-flags" res-prop="flags" res-use="permFlag"></div>'
    + '<div class="gs-item-slot" res-prop="lists" res-use="permList"></div>'
    + '<div class="gs-user-perm-list">'
    + UiParts.check('toolsInherit', { label: 'Chat tools: inherit the master list', on: 'inheritTools' })
    + '<div class="gs-item-list gs-row--nested" data-perm-tools res-attr="{ hidden: toolsInherit }"></div>'
    + '</div>'
    + '<div class="gs-inline-controls">'
    + SettingsListTemplates.button({ label: 'Save permissions', on: 'savePermissions', table: true })
    + SettingsListTemplates.button({ label: 'Close', on: 'closePermissions' })
    + '</div></div>';

  static FLAG = '<label class="gs-user-perm-flag"><span res-prop="label"></span>'
    + '<select class="form-select gs-input-select" res-prop="choice" res-options="options" res-attr="{ \'aria-label\': label }"></select></label>';

  static LIST = '<div class="gs-user-perm-list">'
    + UiParts.check('inherit', { labelProp: 'inheritText', on: 'inheritList' })
    + '<div class="gs-choice-list gs-row--nested" res-attr="{ hidden: inherit }">'
    + '<div class="gs-list-empty" res-prop="emptyText" res-display="!entries.length"></div>'
    + '<div class="gs-item-slot" res-prop="entries" res-use="permEntry" res-use-by="kind"></div>'
    + '</div></div>';

  static ENTRY_BOX = UiParts.check('on', { labelProp: 'text' });
  static ENTRY_HEADING = '<div class="gs-perm-group" res-prop="text"></div>';

  static TEMPLATES = {
    permEditor: SharingUserPermissions.EDITOR,
    permFlag: SharingUserPermissions.FLAG,
    permList: SharingUserPermissions.LIST,
    permEntry: SharingUserPermissions.ENTRY_BOX,
    'permEntry:box': SharingUserPermissions.ENTRY_BOX,
    'permEntry:heading': SharingUserPermissions.ENTRY_HEADING,
  };

  constructor({ catalog, master, user, visibleToolGroups, onSave, onClose }) {
    this._catalog = catalog || {};
    this._master = master || {};
    this._visibleToolGroups = visibleToolGroups || ((groups) => groups);
    this._onSave = onSave;
    this._onClose = onClose;
    this._start = SharingUserPermissions.stateFrom(user && user.overrides);
    this._tools = this._start.tools;
    this._expanded = new Set();
  }

  handlers() {
    return {
      inheritList: (list) => this._inheritList(list),
      savePermissions: (editor) => this._onSave(SharingUserPermissions.overridesFrom(this._state(editor))),
      closePermissions: () => this._onClose(),
    };
  }

  row() {
    const state = this._start;
    return {
      key: 'permissions',
      flags: Object.entries(SharingUserPermissions.FLAG_LABELS).map(([flag, label]) => ({
        key: flag,
        label,
        choice: state.flags[flag],
        options: [
          { value: 'inherit', label: SharingUserPermissions.inheritLabel(this._master, flag) },
          { value: 'on', label: 'Allow' },
          { value: 'off', label: 'Block' },
        ],
      })),
      lists: SharingUserPermissions.LISTS.map((list) => this._listRow(list, state[list.field])),
      toolsInherit: !state.tools,
    };
  }

  drawTools(host, editor) {
    const wrap = host.querySelector('[data-perm-tools]');
    if (!wrap) return;
    if (editor.toolsInherit) { this._tools = null; return; }
    if (!this._tools) this._tools = new Set(SharingUserPermissions.masterTools(this._master));
    ToolGroupsView.render(wrap, this._visibleToolGroups(this._catalog.toolGroups || []), this._tools, {
      expanded: this._expanded,
      emptyText: SharingUserPermissions.TOOLS_EMPTY,
    });
  }

  static stateFrom(overrides) {
    const source = overrides || {};
    const flags = {};
    for (const name of Object.keys(SharingUserPermissions.FLAG_LABELS)) {
      const value = source.shareFlags ? source.shareFlags[name] : undefined;
      flags[name] = typeof value === 'boolean' ? (value ? 'on' : 'off') : 'inherit';
    }
    const asSet = (list) => (Array.isArray(list) ? new Set(list) : null);
    return { flags, llms: asSet(source.llms), imageModels: asSet(source.imageModels), tools: asSet(source.tools) };
  }

  static overridesFrom(state) {
    const shareFlags = {};
    for (const [name, choice] of Object.entries(state.flags)) {
      if (choice !== 'inherit') shareFlags[name] = choice === 'on';
    }
    const asList = (set) => (set ? [...set] : null);
    return { shareFlags, llms: asList(state.llms), imageModels: asList(state.imageModels), tools: asList(state.tools) };
  }

  static inheritLabel(master, flag) {
    return `Inherit (${master[flag] ? 'on' : 'off'})`;
  }

  static masterTools(master) {
    if (Array.isArray(master.webAllowedTools)) return master.webAllowedTools;
    return Array.isArray(master.webDefaultTools) ? master.webDefaultTools : [];
  }

  _state(editor) {
    const flags = {};
    for (const flag of editor.flags) flags[flag.key] = flag.choice;
    const state = { flags, tools: editor.toolsInherit ? null : new Set(this._tools || []) };
    for (const list of editor.lists) {
      state[list.field] = list.inherit ? null : new Set(list.entries.filter((entry) => entry.kind === 'box' && entry.on).map((entry) => entry.value));
    }
    return state;
  }

  _listRow({ field, label, empty }, chosen) {
    return {
      key: field,
      field,
      inheritText: `${label}: inherit the master settings`,
      inherit: !chosen,
      emptyText: empty,
      entries: this._entries(field, chosen),
    };
  }

  _entries(field, chosen) {
    const box = (value, text) => ({ kind: 'box', key: `${field}:${value}`, field, value, text, on: !!(chosen && chosen.has(value)) });
    if (field === 'llms') return (this._catalog.llms || []).map((model) => box(model.ref, model.label || model.ref));
    const entries = [];
    for (const group of ModelTreeOptions.groups(this._catalog.imageModels || [], ModelTreeOptions.FULL_NAMES)) {
      if (group.heading !== null) entries.push({ kind: 'heading', key: `heading:${group.heading}`, text: group.heading });
      for (const { item, name } of group.items) entries.push(box(item.id, `${name || item.label || item.id} (${(item.kinds || []).join(', ')})`));
    }
    return entries;
  }

  _inheritList(list) {
    if (list.inherit) return;
    for (const entry of list.entries) if (entry.kind === 'box') entry.on = true;
  }
}
