import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import IntervalPicker from '../../../ui-kit/ui/IntervalPicker.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';
import SourceStatus from './SourceStatus.js';

export default class TaskSourcesSection extends HubSection {
  static DEFAULT_INTERVAL_MS = 300000;
  static DEFAULT_ASSIGNEE = 'me';
  static TOKEN_PLACEHOLDER = 'pk_...';
  static HELD_PLACEHOLDER = 'Taken from your ClickUp tab';
  static ADD_TITLE = 'Add a ClickUp workspace';
  static ADD_LABEL = 'Add workspace';
  static LIST_SCOPES = [
    { value: 'mine', label: 'Assigned to me' },
    { value: 'mine-or-unassigned', label: 'Mine + unassigned' },
    { value: 'all', label: 'All tasks' },
  ];

  static MARKUP = HubSettingsTemplates.heading('Task trackers', { countVar: 'count', countId: 'tsCount' })
    + '<div class="luma-field-help">Each ClickUp workspace imports the tasks assigned to you from the lists you pick. Moving a card on the board changes the task\'s status; messages you write on a card are posted as comments.</div>'
    + '<div class="luma-list ext-mt-8" id="ext-hub-tsList" res="sources" res-use="hubSourceRow" res-use-by="kind" res-empty="tsEmpty" res-container></div>'
    + '<details class="ext-details ext-mt-12" id="ext-hub-tsAdd" res-attr="{ open: formOpen }" res-ontoggle="res.formToggled">'
    + '<summary id="ext-hub-tsFormTitle" res="formTitle"></summary>'
    + '<div class="luma-callout ext-mt-8" id="ext-hub-tsHeld" role="status" res-display="heldText">'
    + '<span id="ext-hub-tsHeldText" res="heldText"></span> '
    + HubSettingsTemplates.button('Discard token', 'discardHeld', { id: 'ext-hub-tsHeldDiscard' })
    + '</div>'
    + '<div class="ext-form-grid ext-mt-8" res="form">'
    + '<div class="luma-field"><label class="luma-field-label">Label</label>'
    + '<input type="text" class="luma-field-input" id="ext-hub-tsLabel" placeholder="Acme ClickUp" res-prop="label"></div>'
    + '<div class="luma-field"><label class="luma-field-label">API token</label>'
    + '<input type="password" class="luma-field-input" id="ext-hub-tsToken" res-prop="token" res-attr="{ placeholder: tokenPlaceholder, disabled: tokenHeld }">'
    + '<div class="luma-field-help">ClickUp > Settings > Apps > API token. Stored encrypted. Leave blank when editing to keep the saved one.</div></div>'
    + '<div class="luma-field"><label class="luma-field-label">Assignee</label>'
    + '<input type="text" class="luma-field-input" id="ext-hub-tsAssignee" res-prop="assignee">'
    + '<div class="luma-field-help">"me" is the token\'s owner; or a member\'s name or email as shown in ClickUp.</div></div>'
    + `<div class="luma-field"><label class="luma-field-label">Sync</label>${HubSettingsTemplates.INTERVAL_SLOT}</div>`
    + `<div class="luma-field ext-form-grid-full">${UiParts.check('includeClosed', { label: 'Include closed tasks', attrs: 'id: \'ext-hub-tsClosed\'' })}</div>`
    + '<div class="luma-field ext-form-grid-full"><div class="ext-layout-inline ext-layout-inline--gap-sm">'
    + HubSettingsTemplates.button('Load lists', 'discover', { id: 'ext-hub-tsDiscover' })
    + '<span class="luma-field-help" id="ext-hub-tsDiscoverNote" style="margin-top:0;" res-prop="note"></span></div>'
    + '<div class="ext-mt-8" id="ext-hub-tsTree" res-prop="teams" res-use="tsTeam"></div>'
    + '<div class="luma-empty luma-empty--plain" res-display="noLists">No lists found.</div></div>'
    + '<div class="luma-field ext-form-grid-full" id="ext-hub-tsMapWrap" res-display="mapShown">'
    + '<label class="luma-field-label">Status map</label>'
    + '<div class="luma-field-help">The ClickUp status each board column stands for. Leave a column blank to match statuses by name.</div>'
    + '<div class="ext-mt-8" id="ext-hub-tsMap"><datalist id="ext-hub-tsStatuses" res-prop="statuses" res-use="tsStatus"></datalist>'
    + '<div style="display:contents" res-prop="statusMap" res-use="tsMapRow"></div></div></div>'
    + '</div>'
    + '<div res="formBar">'
    + HubSettingsTemplates.buttons(UiParts.button({ labelProp: 'saveLabel', on: 'save' }).replace('<button ', '<button id="ext-hub-tsSaveBtn" ')
      + HubSettingsTemplates.button('Cancel', 'cancel', { id: 'ext-hub-tsCancelBtn', display: 'editing' }))
    + '</div>'
    + '</details>';

  static TEAM = '<div class="ext-card ext-mb-8"><div class="ext-card-header"><span class="ext-card-title" res-prop="name"></span></div>'
    + '<div class="ext-card-body" res-prop="spaces" res-use="tsSpace"></div></div>';

  static SPACE = '<div class="ext-mb-8"><div class="luma-field-label" res-prop="name"></div>'
    + '<div class="ext-checkbox-group" res-prop="lists" res-use="tsListTick"></div></div>';

  static LIST_TICK = '<div class="ext-layout-inline ext-layout-inline--gap-sm">'
    + '<label class="luma-check"><input type="checkbox" res-prop="chosen" res-onchange="res.listTicked" res-attr="{ \'data-list-id\': id }"> '
    + '<span res-prop="name"></span> <span class="luma-muted" res-display="folderText" res-prop="folderText"></span></label>'
    + '<select class="luma-field-input" title="Which tasks of this list to import" style="width:auto;padding:2px 6px;font-size:12px" '
    + 'res-prop="scope" res-options="scopeOptions" res-attr="{ \'data-scope-for\': id, disabled: !chosen }"></select></div>';

  static STATUS = '<option res-attr="{ value: value }"></option>';

  static MAP_ROW = '<div class="ext-form-row-inline ext-mb-8"><label class="luma-field-label" style="min-width:120px" res-prop="title"></label>'
    + '<input type="text" class="luma-field-input" list="ext-hub-tsStatuses" placeholder="ClickUp status" res-prop="value" res-attr="{ \'data-column\': column }"></div>';

  static TEMPLATES = {
    ...HubSettingsTemplates.TEMPLATES,
    tsEmpty: UiParts.empty('No task trackers yet.', { plain: true }),
    tsTeam: TaskSourcesSection.TEAM,
    tsSpace: TaskSourcesSection.SPACE,
    tsListTick: TaskSourcesSection.LIST_TICK,
    tsStatus: TaskSourcesSection.STATUS,
    tsMapRow: TaskSourcesSection.MAP_ROW,
  };

  constructor(tab) {
    super(tab);
    this._sources = [];
    this._columns = [];
    this._view = null;
    this._interval = null;
    this._editing = null;
    this._discovered = null;
    this._held = null;
    this._usingHeld = false;
  }

  html() {
    return HubSettingsTemplates.host('tsSection');
  }

  bind(container) {
    super.bind(container);
    this._view = new ResonantView({
      markup: TaskSourcesSection.MARKUP,
      templates: TaskSourcesSection.TEMPLATES,
      state: {
        count: '0', sources: [], formOpen: false, formTitle: TaskSourcesSection.ADD_TITLE, heldText: '',
        formBar: TaskSourcesSection._addBar(), scopeOptions: TaskSourcesSection.LIST_SCOPES,
        form: TaskSourcesSection._emptyForm(),
      },
      handlers: {
        formToggled: (item, event) => { this._view.state.formOpen = event.target.open; },
        discardHeld: () => this.act(() => this.call('discardHeldTaskToken'), 'Token discarded.'),
        discover: () => this._discover(),
        save: () => this._save(),
        cancel: () => { this._resetForm(); this._followHeldToken(); },
        action: (entry) => this._onRowAction(entry),
        listTicked: () => this._drawStatusMap(),
      },
    }).mount(this.$('tsSection'));
    this._view.flush();
    this._interval = IntervalPicker.mount(this.$('tsSection').querySelector('[data-interval-slot]'), TaskSourcesSection.DEFAULT_INTERVAL_MS, { id: 'ext-hub-tsInterval' });
  }

  unbind() {
    this._view = null;
    this._interval = null;
    super.unbind();
  }

  setColumns(columns) {
    this._columns = columns || [];
    this._drawList();
    if (this._discovered) this._drawStatusMap();
  }

  async load() {
    if (!this._root) return;
    const { sources, held } = await this.call('listTaskSources');
    this._sources = sources || [];
    this._held = held || null;
    this._drawList();
    await this._followHeldToken();
  }

  async _followHeldToken() {
    if (!this._view) return undefined;
    if (this._held && !this._editing && this._usingHeld !== TaskSourcesSection.holdKey(this._held)) return this._useHeldToken();
    if (!this._held && this._usingHeld) this._resetForm();
    return undefined;
  }

  async _useHeldToken() {
    if (this._usingHeld) this._resetForm();
    this._usingHeld = TaskSourcesSection.holdKey(this._held);
    Object.assign(this._form(), { token: '', tokenHeld: true, tokenPlaceholder: TaskSourcesSection.HELD_PLACEHOLDER });
    this._view.set({ heldText: TaskSourcesSection.heldText(this._held), formOpen: true });
    await this._discover();
    if (!this._form().label.trim()) this._form().label = TaskSourcesSection.suggestedLabel(this._shownTeams());
    this._view.flush();
  }

  static holdKey(held) {
    return `${held.teamId || ''}|${held.heldAt || ''}`;
  }

  _shownTeams() {
    const teams = (this._discovered && this._discovered.teams) || [];
    const teamId = this._usingHeld && this._held ? this._held.teamId : '';
    const own = teamId ? teams.filter((team) => String(team.id) === String(teamId)) : [];
    return own.length ? own : teams;
  }

  static heldText(held) {
    const who = held && held.account ? ` of ${held.account}` : '';
    return `Using the API token${who} taken from your ClickUp tab. Pick the lists to import, then add the workspace.`;
  }

  static suggestedLabel(teams) {
    const team = (teams || [])[0];
    return team && team.name ? `${team.name} ClickUp` : '';
  }

  _form() {
    return this._view.state.form;
  }

  static _addBar() {
    return { saveLabel: TaskSourcesSection.ADD_LABEL, editing: false };
  }

  static _emptyForm() {
    return {
      label: '', token: '', tokenHeld: false, tokenPlaceholder: TaskSourcesSection.TOKEN_PLACEHOLDER,
      assignee: TaskSourcesSection.DEFAULT_ASSIGNEE, includeClosed: false, note: '', teams: [], noLists: false,
      statuses: [], statusMap: [], mapShown: false,
    };
  }

  _drawList() {
    if (!this._view) return;
    this._view.set({ count: String(this._sources.length), sources: this._sources.map((s) => TaskSourcesSection._row(s, this._columns)) });
    this._view.flush();
  }

  static _row(s, columns = []) {
    const lists = (s.config && s.config.listIds) || [];
    const links = TaskSourcesSection.linksText(s, columns);
    const actions = [HubSettingsTemplates.action('sync', 'Sync now', s.id), HubSettingsTemplates.action('edit', 'Edit lists', s.id)];
    if (links) actions.push(HubSettingsTemplates.action('reset', 'Reset links', s.id));
    actions.push(HubSettingsTemplates.action('remove', 'Remove', s.id));
    const lines = [HubSettingsTemplates.line('meta', s.connected === false ? 'No token saved.' : SourceStatus.text(s))];
    if (links) lines.push(HubSettingsTemplates.line('meta', `Linked statuses: ${links}`));
    return {
      key: s.id,
      kind: 'source',
      attrs: { 'data-id': s.id },
      dot: SourceStatus.dotClass(s),
      name: s.label,
      badges: [HubSettingsTemplates.badge('ClickUp'), HubSettingsTemplates.badge(`${lists.length} list${lists.length === 1 ? '' : 's'}`)],
      actions,
      lines,
    };
  }

  static linksText(source, columns = []) {
    const links = (source.config && source.config.statusColumns) || {};
    const labels = (source.config && source.config.statusLabels) || {};
    const title = (key) => ((columns.find((c) => c.key === key) || {}).title || key);
    return Object.entries(links).map(([status, key]) => `${labels[status] || status} -> ${title(key)}`).join(', ');
  }

  async _onRowAction(entry) {
    const id = entry.target;
    if (entry.id === 'sync') return this.act(() => this.call('syncNow', { kind: 'tasks', sourceId: id }), 'Tasks synced.');
    if (entry.id === 'edit') return this._edit(id);
    if (entry.id === 'reset') {
      const ok = await Dialogs.confirm('Forget the statuses linked to columns for this workspace? Its tasks go back to matching columns by name, and unmatched statuses show as their own lanes again.');
      if (ok) await this.act(() => this.call('resetStatusLinks', id), 'Links reset.');
    }
    if (entry.id === 'remove') {
      const ok = await Dialogs.confirm('Remove this workspace and its imported tasks from the board?');
      if (ok) await this.act(() => this.call('removeTaskSource', id), 'Workspace removed.');
    }
    return undefined;
  }

  async _edit(id) {
    const source = this._sources.find((s) => s.id === id);
    if (!source) return;
    this._resetForm();
    this._editing = source;
    const config = source.config || {};
    this._view.set({ formTitle: `Edit ${source.label}`, formBar: { saveLabel: 'Save changes', editing: true }, formOpen: true });
    Object.assign(this._form(), {
      label: source.label || '', token: '', assignee: config.assignee || TaskSourcesSection.DEFAULT_ASSIGNEE, includeClosed: !!config.includeClosed,
    });
    this._interval.set(source.intervalMs || TaskSourcesSection.DEFAULT_INTERVAL_MS);
    await this._discover();
  }

  _resetForm() {
    this._editing = null;
    this._discovered = null;
    this._usingHeld = false;
    this._view.set({ formTitle: TaskSourcesSection.ADD_TITLE, formBar: TaskSourcesSection._addBar(), heldText: '' });
    Object.assign(this._form(), TaskSourcesSection._emptyForm());
    this._view.flush();
  }

  async _discover() {
    const form = this._form();
    const token = form.token.trim();
    const request = token ? { token } : (this._usingHeld ? { held: true } : (this._editing ? { sourceId: this._editing.id } : null));
    if (!request) {
      form.note = 'Enter the API token first.';
      return;
    }
    form.note = 'Loading';
    try {
      this._discovered = await this.call('discoverTaskSource', request);
      if (!this._view) return;
      const user = this._discovered.user || {};
      form.note = user.username ? `Signed in as ${user.username}` : '';
      this._drawTree();
      this._drawStatusMap();
    } catch (err) {
      form.note = `Could not load lists: ${(err && err.message) || err}`;
    }
    if (this._view) this._view.flush();
  }

  _drawTree() {
    const config = (this._editing && this._editing.config) || {};
    const chosen = new Set((config.listIds || []).map(String));
    const scopes = config.listScopes || {};
    const teams = this._shownTeams();
    Object.assign(this._form(), {
      teams: teams.map((team) => ({
        key: String(team.id),
        name: team.name,
        spaces: (team.spaces || []).map((space) => ({
          key: String(space.id),
          name: space.name,
          lists: (space.lists || []).map((list) => ({
            key: String(list.id),
            id: String(list.id),
            name: list.name,
            folderText: list.folder ? `(${list.folder})` : '',
            chosen: chosen.has(String(list.id)),
            scope: scopes[String(list.id)] || TaskSourcesSection.LIST_SCOPES[0].value,
          })),
        })),
      })),
      noLists: !teams.length,
    });
  }

  _shownLists() {
    return this._form().teams.flatMap((team) => team.spaces.flatMap((space) => space.lists));
  }

  _chosenListIds() {
    return this._shownLists().filter((list) => list.chosen).map((list) => list.id);
  }

  _readListScopes() {
    const scopes = {};
    for (const list of this._shownLists()) {
      if (list.chosen && list.scope !== TaskSourcesSection.LIST_SCOPES[0].value) scopes[list.id] = list.scope;
    }
    return scopes;
  }

  _drawStatusMap() {
    if (!this._view) return;
    const form = this._form();
    const current = this._readStatusMap();
    const saved = (this._editing && this._editing.config && this._editing.config.statusMap) || {};
    Object.assign(form, {
      mapShown: this._chosenListIds().length > 0,
      statuses: this._chosenStatuses().map((status) => ({ key: status, value: status })),
      statusMap: this._columns.map((column) => ({
        key: column.key,
        column: column.key,
        title: column.title,
        value: current[column.key] != null ? current[column.key] : (saved[column.key] || ''),
      })),
    });
    this._view.flush();
  }

  _chosenStatuses() {
    const chosen = new Set(this._chosenListIds());
    const names = new Set();
    for (const team of (this._discovered && this._discovered.teams) || []) {
      for (const space of team.spaces || []) {
        for (const list of space.lists || []) {
          if (chosen.has(String(list.id))) for (const s of list.statuses || []) names.add(s);
        }
      }
    }
    return [...names];
  }

  _readStatusMap() {
    const map = {};
    for (const row of this._form().statusMap) {
      const value = String(row.value || '').trim();
      if (value) map[row.column] = value;
    }
    return map;
  }

  _readForm() {
    const form = this._form();
    const token = form.token.trim();
    const config = {
      listIds: this._chosenListIds(),
      listScopes: this._readListScopes(),
      assignee: form.assignee.trim() || TaskSourcesSection.DEFAULT_ASSIGNEE,
      includeClosed: !!form.includeClosed,
      statusMap: this._readStatusMap(),
    };
    if (token) config.token = token;
    const input = { kind: 'clickup', label: form.label.trim(), config, intervalMs: this._interval.get() };
    if (this._usingHeld && !token) input.held = true;
    return input;
  }

  async _save() {
    const input = this._readForm();
    if (!input.label) return this._tab.notify('Give the workspace a label.', false);
    if (!this._editing && !input.config.token && !input.held) return this._tab.notify('Enter the API token.', false);
    if (!input.config.listIds.length) return this._tab.notify('Load lists and pick at least one.', false);
    const editing = this._editing;
    return this.act(async () => {
      if (editing) await this.call('updateTaskSource', editing.id, input);
      else await this.call('addTaskSource', input);
      this._resetForm();
    }, editing ? 'Workspace saved.' : 'Workspace added. First sync is running.');
  }
}
