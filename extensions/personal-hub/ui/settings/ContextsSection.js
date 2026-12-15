import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class ContextsSection extends HubSection {
  static HOST_ID = 'ctxSection';
  static PALETTE = ['#60a5fa', '#a78bfa', '#34d399', '#f472b6', '#22d3ee', '#facc15', '#fb923c', '#94a3b8'];
  static GRIP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>';
  static DROP_LINE = { above: '0 -2px 0 var(--text-secondary)', below: '0 2px 0 var(--text-secondary)' };
  static BLOCK_STYLE = 'border:1px solid var(--border-soft);border-radius:var(--radius-md);padding:10px 12px';
  static TICKED = {
    partition: { label: 'Tabs', choices: 'tabs', emptyText: 'No signed-in tabs found yet.' },
    calendar: { label: 'Calendars', choices: 'calendars', emptyText: 'No calendars connected yet.' },
    tasks: { label: 'Trackers', choices: 'trackers', emptyText: 'No task trackers connected yet.' },
  };
  static TYPED = {
    conversation: { label: 'Conversations', placeholder: '#acme-project, Dana Reyes', help: 'A channel or chat by its name. It wins over the tab it is in, so one channel of a shared workspace can belong here' },
    subject: { label: 'Subject has', placeholder: 'Acme, purchase order', help: 'Mail whose subject has one of these words or phrases, whoever sent it and whichever mailbox it arrives in' },
    domain: { label: 'Domains', placeholder: 'acme.com, acme.atlassian.net', help: 'Mail from these domains and notifications from these sites' },
    url: { label: 'Link contains', placeholder: 'T024BE7LD, /client/acme', help: 'A workspace or team id that shows in the address of its tab' },
    app: { label: 'Whole apps', placeholder: 'messages, whatsapp', help: 'Everything from an app (slack, teams, gmail, outlook, messages, clickup, ...)' },
  };
  static LABEL = 'class="luma-field-label" style="margin:0;min-width:96px"';

  static MARKUP = `
    <h4 class="luma-section-label">Contexts</h4>
    <div class="luma-field-help">Name the companies or areas you work across, and say what belongs to each. Activity, summaries and the focus view are grouped by these instead of by app. Anything that matches no context lands in Other. When two rules could apply, a named conversation wins, then a word in a mail's subject, then (for mail and direct messages) the context you gave the sender under People, then a link match, the tab, the domain and the app.</div>
    <div class="luma-field-help ext-mt-8" id="ext-hub-ctxOrderHelp" res-attr="{ hidden: orderHelpHidden }">The order is also your ranking. When two things are equally serious, the one in the higher context comes first; something more serious still comes first wherever it is. Drag a context by its handle, or use Up and Down, then save. A new context starts at the bottom.</div>
    <div class="ext-mt-8" id="ext-hub-ctxList" res="contexts" res-use="ctxBlock" res-empty="ctxEmpty" res-container></div>
    <div class="luma-form-actions ext-form-buttons--start ext-mt-8">
      ${HubSettingsTemplates.button('Add context', 'add', { id: 'ext-hub-ctxAddBtn', display: '!only' })}
      ${HubSettingsTemplates.button('Save contexts', 'save', { id: 'ext-hub-ctxSaveBtn', small: false })}
    </div>`;

  static BLOCK = '<div class="ext-hub-context ext-mb-8" res-ondragover="res.dragOver" res-ondrop="res.drop" '
    + `res-attr="{ 'data-index': item.index, hidden: item.hidden, style: '${ContextsSection.BLOCK_STYLE}' + (item.dropLine ? ';box-shadow:' + item.dropLine : '') }">`
    + '<div class="ext-form-row-inline" style="align-items:center">'
    + '<span style="display:contents" res-prop="handle" res-use="ctxHandle"></span>'
    + '<input type="color" data-field="color" aria-label="Colour" style="width:34px;height:28px;padding:0;border:0;background:transparent" res-prop="color">'
    + '<input type="text" class="luma-field-input" data-field="name" placeholder="Company or area, for example Acme" aria-label="Context name" res-prop="name">'
    + '<span style="display:contents" res-prop="controls" res-use="ctxControls"></span>'
    + '</div>'
    + '<div style="display:contents" res-prop="groups" res-use="ctxGroup"></div>'
    + '<div style="display:contents" res-prop="typed" res-use="ctxTyped"></div>'
    + '</div>';

  static HANDLE = `<span data-drag-handle draggable="true" title="Drag to move this context up or down" style="display:inline-flex;cursor:grab;color:var(--text-secondary)" res-ondragstart="res.dragStart" res-ondragend="res.dragEnd">${ContextsSection.GRIP}</span>`;

  static CONTROLS = '<span style="display:contents">'
    + HubSettingsTemplates.button('Up', 'up', { action: 'up', title: 'Move up: ranked higher', attrs: "'aria-label': 'Move ' + item.subject + ' up', disabled: item.first" })
    + HubSettingsTemplates.button('Down', 'down', { action: 'down', title: 'Move down: ranked lower', attrs: "'aria-label': 'Move ' + item.subject + ' down', disabled: item.last" })
    + HubSettingsTemplates.button('Remove', 'remove', { action: 'remove', title: 'Remove this context' })
    + '</span>';

  static GROUP = '<div class="ext-form-row-inline ext-mt-8" style="flex-wrap:wrap;align-items:center">'
    + `<span ${ContextsSection.LABEL} res-prop="label"></span>`
    + '<span style="display:contents" res-prop="boxes" res-use="ctxTick"></span>'
    + '<span class="luma-field-help" style="margin:0" res-prop="emptyText" res-display="boxes.length === 0"></span>'
    + '</div>';

  static TICK = '<label class="luma-check" style="margin-right:12px">'
    + '<input type="checkbox" res-prop="checked" res-attr="{ \'data-rule\': item.kind, value: item.value }"> <span res-prop="label"></span></label>';

  static TYPED_ROW = '<div class="ext-form-row-inline ext-mt-8">'
    + `<label ${ContextsSection.LABEL} res-prop="label" res-attr="{ title: item.help }"></label>`
    + '<input type="text" class="luma-field-input" res-prop="value" '
    + 'res-attr="{ \'data-typed\': item.kind, placeholder: item.placeholder, title: item.help, \'aria-label\': item.label }">'
    + '</div>';

  static TEMPLATES = {
    ctxBlock: ContextsSection.BLOCK,
    ctxHandle: ContextsSection.HANDLE,
    ctxControls: ContextsSection.CONTROLS,
    ctxGroup: ContextsSection.GROUP,
    ctxTick: ContextsSection.TICK,
    ctxTyped: ContextsSection.TYPED_ROW,
    ctxEmpty: UiParts.empty('No contexts yet. Add one for each company or area you work across.', { plain: true }),
  };

  constructor(tab) {
    super(tab);
    this._choices = { tabs: [], calendars: [], trackers: [] };
    this._only = null;
    this._dragKey = null;
    this._added = 0;
  }

  html() {
    return HubSettingsTemplates.host(ContextsSection.HOST_ID);
  }

  bind(container) {
    super.bind(container);
    this._mountView(ContextsSection.HOST_ID, {
      markup: ContextsSection.MARKUP,
      templates: ContextsSection.TEMPLATES,
      state: { contexts: [], only: false, orderHelpHidden: true },
      handlers: {
        add: () => this._add(),
        save: () => this._save(),
        up: (control) => this._step(control.contextKey, -1, 'up'),
        down: (control) => this._step(control.contextKey, 1, 'down'),
        remove: (control) => this._remove(control.contextKey),
        dragStart: (handle, event) => this._dragStart(handle, event),
        dragOver: (context, event) => this._dragOver(context, event),
        drop: (context, event) => this._drop(context, event),
        dragEnd: () => this._endDrag(),
      },
    });
  }

  focus({ contextId = null } = {}) {
    this._only = contextId || null;
  }

  async load() {
    if (!this._view) return;
    const [contexts, choices] = await Promise.all([this.call('listContexts'), this.call('listContextChoices').catch(() => ({}))]);
    this._choices = { tabs: choices.tabs || [], calendars: choices.calendars || [], trackers: choices.trackers || [] };
    this._view.set({ contexts: (contexts.contexts || []).map((context, index) => this._contextRow(context, index)), only: !!this._only });
    this._renumber();
  }


  _contexts() {
    return this._view.state.contexts;
  }

  _contextRow(context, index) {
    const key = context.id || `new-${++this._added}`;
    const values = (kind) => (context.rules || []).filter((rule) => rule.kind === kind).map((rule) => rule.value);
    const only = !!this._only;
    return {
      key,
      id: context.id,
      index,
      name: context.name || '',
      color: context.color || ContextsSection.PALETTE[index % ContextsSection.PALETTE.length],
      hidden: only && context.id !== this._only,
      dropLine: '',
      handle: only ? [] : [{ key: 'handle', contextKey: key }],
      controls: only ? [] : [{ key: 'controls', contextKey: key, subject: '', first: false, last: false }],
      groups: Object.entries(ContextsSection.TICKED).map(([kind, group]) => this._groupRow(kind, group, values(kind))),
      typed: Object.entries(ContextsSection.TYPED).map(([kind, typed]) => ({ key: kind, kind, ...typed, value: values(kind).join(', ') })),
    };
  }

  _groupRow(kind, group, chosen) {
    const choices = this._choices[group.choices];
    const known = new Set(choices.map((choice) => choice.value));
    const all = [...choices, ...chosen.filter((value) => !known.has(value)).map((value) => ({ value, label: `${value} (not open)` }))];
    return {
      key: kind, label: group.label, emptyText: group.emptyText,
      boxes: all.map((choice) => ({ key: choice.value, kind, value: choice.value, label: choice.label, checked: chosen.includes(choice.value) })),
    };
  }

  _renumber() {
    const contexts = this._contexts();
    contexts.forEach((context, index) => {
      context.index = index;
      const controls = context.controls[0];
      if (controls) Object.assign(controls, { subject: context.name || 'this context', first: index === 0, last: index === contexts.length - 1 });
    });
    this._view.set({ orderHelpHidden: !!this._only || contexts.length < 2 });
    this._view.flush();
  }

  _read() {
    return this._contexts().map((context) => {
      const rules = [];
      for (const group of context.groups) {
        for (const box of group.boxes) if (box.checked) rules.push({ kind: box.kind, value: box.value });
      }
      for (const typed of context.typed) {
        for (const value of String(typed.value).split(',').map((v) => v.trim()).filter(Boolean)) rules.push({ kind: typed.kind, value });
      }
      return { id: context.id, name: String(context.name).trim(), color: context.color, rules };
    });
  }

  _indexOf(key) {
    return this._contexts().findIndex((context) => context.key === key);
  }

  _remove(key) {
    this._contexts().splice(this._indexOf(key), 1);
    this._renumber();
  }

  _step(key, delta, action) {
    const from = this._indexOf(key);
    const to = from + delta;
    if (to < 0 || to >= this._contexts().length) return;
    this._move(from, delta < 0 ? to : to + 1);
    const block = this.$$('#ext-hub-ctxList [data-index]')[to];
    if (!block) return;
    const button = block.querySelector(`button[data-action="${action}"]:not([disabled])`)
      || block.querySelector(`button[data-action="${action === 'up' ? 'down' : 'up'}"]`);
    if (button) button.focus();
  }

  _move(from, insertAt) {
    const contexts = this._contexts();
    const [moved] = contexts.splice(from, 1);
    contexts.splice(insertAt > from ? insertAt - 1 : insertAt, 0, moved);
    this._renumber();
  }

  _dragStart(handle, event) {
    this._dragKey = handle.contextKey;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', handle.contextKey);
      event.dataTransfer.setDragImage(event.currentTarget.closest('.ext-hub-context'), 12, 12);
    }
  }

  _dragOver(context, event) {
    if (this._dragKey === null) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    const line = ContextsSection.DROP_LINE[ContextsSection._dropsAbove(event) ? 'above' : 'below'];
    for (const other of this._contexts()) other.dropLine = other === context ? line : '';
    this._view.flush();
  }

  _drop(context, event) {
    if (this._dragKey === null) return;
    event.preventDefault();
    const from = this._indexOf(this._dragKey);
    const target = this._indexOf(context.key);
    const above = ContextsSection._dropsAbove(event);
    this._endDrag();
    this._move(from, above ? target : target + 1);
  }

  static _dropsAbove(event) {
    const box = event.currentTarget.getBoundingClientRect();
    return !box.height || event.clientY < box.top + box.height / 2;
  }

  _endDrag() {
    this._dragKey = null;
    for (const context of this._contexts()) context.dropLine = '';
    this._view.flush();
  }

  _add() {
    const contexts = this._contexts();
    contexts.push(this._contextRow({ name: '', color: ContextsSection.PALETTE[contexts.length % ContextsSection.PALETTE.length], rules: [] }, contexts.length));
    this._renumber();
    const blocks = this.$$('#ext-hub-ctxList [data-index]');
    const last = blocks[blocks.length - 1];
    if (last) last.querySelector('[data-field="name"]').focus();
  }

  _save() {
    const contexts = this._read().filter((context) => context.name);
    return this.act(() => this.call('saveContexts', contexts), 'Contexts saved.');
  }
}
