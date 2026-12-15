import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import HtmlEscaper from '../../../../core/llm-server/ui/js/format/HtmlEscaper.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import SavedBadge from '../../../ui-kit/ui/SavedBadge.js';
import TimeText from '../../../ui-kit/ui/TimeText.js';
import IntervalPicker from '../../../ui-kit/ui/IntervalPicker.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class SignalSourcesSection extends HubSection {
  static KINDS = [
    { value: 'Monitor', label: 'Monitor' },
    { value: 'Platform', label: 'Platform notices' },
    { value: 'ScheduledTask', label: 'Scheduled job' },
  ];
  static NATURES = [
    { value: 'State', label: 'Says when something is down' },
    { value: 'Events', label: 'Sends errors or log lines' },
  ];
  static REPORT_PATH = '/api/hub/assistant/report';
  static NEW_CHECK = 'new';
  static CHECK_INTERVAL_ID = 'ext-hub-sigCheckInterval';
  static NOTE_STYLE = 'margin-top:0;';
  static DOTTED_NOTE_STYLE = 'margin-top:0;padding-left:calc(8px + var(--space-2));';

  static MARKUP = HubSettingsTemplates.heading('Machine signals')
    + '<div class="luma-field-help">Alerts, error feeds and scheduled checks speak about a system, not as a person. What they send counts as evidence about that system.</div>'
    + '<div class="luma-field-label ext-mt-8">Tagged sources</div>'
    + '<div id="ext-hub-sigTags" res="tags" res-use="hubSourceRow" res-use-by="kind" res-empty="sigNoTags" res-container></div>'
    + '<div class="luma-field-label ext-mt-8">Reporters</div>'
    + '<div class="luma-field-help">A script, monitor or agent that reports failures straight into the Hub. Each has its own token.</div>'
    + '<div id="ext-hub-sigReporters">'
    + '<div style="display:contents" res="reporters" res-use="hubSourceRow" res-use-by="kind" res-empty="sigNoReporters" res-container></div>'
    + '<div class="luma-field-help" res="refusedText" res-display="refusedText"></div></div>'
    + '<div id="ext-hub-sigReporterForm">'
    + SignalSourcesSection._tokenCallout()
    + `<div res-display="reporterMode === 'button'">${HubSettingsTemplates.buttons(HubSettingsTemplates.button('Add a reporter', 'addReporter', { action: 'add-reporter' }))}</div>`
    + SignalSourcesSection._reporterForm()
    + '</div>'
    + '<div class="luma-field-label ext-mt-8">Checks</div>'
    + '<div id="ext-hub-sigChecks">'
    + '<div style="display:contents" res="checks" res-use="hubSourceRow" res-use-by="kind" res-empty="sigNoChecks" res-container></div>'
    + '<div style="display:contents" res="newCheck" res-use="hubSourceRow" res-use-by="kind" res-container></div>'
    + `<div res-display="!checkFormOpen">${HubSettingsTemplates.buttons(HubSettingsTemplates.button('Add a check', 'addCheck', { action: 'add-check', attrs: 'disabled: !canAddCheck' }))}</div>`
    + '</div>';

  static NOTE_LINE = '<div class="luma-muted" res-prop="text" res-attr="{ style: item.dotted ? \'' + SignalSourcesSection.DOTTED_NOTE_STYLE + '\' : \'' + SignalSourcesSection.NOTE_STYLE + '\' }"></div>';
  static ERROR_LINE = '<div class="luma-form-err" data-role="error" role="alert" res-prop="text"></div>';

  static TAG_FORM = '<div class="luma-dockpanel-row" res-attr="item.attrs">'
    + '<div class="luma-dockpanel-rowhead"><span class="luma-dockpanel-rowname" res-prop="name"></span></div>'
    + '<div class="ext-form-grid ext-mt-8">'
    + SignalSourcesSection._field('Kind', SignalSourcesSection._select('tagKind', 'Kind', 'sourceKind', 'kindOptions'))
    + SignalSourcesSection._field('What it sends', SignalSourcesSection._select('tagNature', 'What it sends', 'signalNature', 'natureOptions'))
    + SignalSourcesSection._field('Context', SignalSourcesSection._select('tagContext', 'Context', 'contextId', 'contextOptions'))
    + SignalSourcesSection._field('System it speaks for', SignalSourcesSection._input('tagSystem', 'System it speaks for', 'system', 'for example billing'))
    + '</div>'
    + HubSettingsTemplates.buttons(HubSettingsTemplates.button('Cancel', 'cancelTag', { action: 'cancel-tag' })
      + HubSettingsTemplates.button('Save', 'saveTag', { action: 'save-tag', tone: 'primary' }))
    + '<div class="luma-form-err" data-role="error" role="alert" res-prop="error"></div></div>';

  static CHECK_FORM = '<div class="luma-dockpanel-row" res-attr="item.attrs">'
    + '<div class="luma-dockpanel-rowhead"><span class="luma-dockpanel-rowname" res-prop="name"></span></div>'
    + '<div class="ext-form-grid ext-mt-8">'
    + SignalSourcesSection._field('Kind', SignalSourcesSection._select('checkType', 'Kind', 'checkType', 'checkKindOptions', 'res-onchange="res.checkKindChanged"'))
    + SignalSourcesSection._field('Name', SignalSourcesSection._input('checkName', 'Name', 'checkName', 'for example Web health'))
    + SignalSourcesSection._field('Context', SignalSourcesSection._select('checkContext', 'Context', 'contextId', 'contextOptions'))
    + SignalSourcesSection._field('System it speaks for', SignalSourcesSection._input('checkSystem', 'System it speaks for', 'system', 'for example web'))
    + SignalSourcesSection._field('How often', HubSettingsTemplates.INTERVAL_SLOT)
    + '<div style="display:contents" res-prop="declared" res-use="sigCheckField"></div>'
    + '</div>'
    + HubSettingsTemplates.buttons(HubSettingsTemplates.button('Cancel', 'cancelCheck', { action: 'cancel-check' })
      + HubSettingsTemplates.button('Save', 'saveCheck', { action: 'save-check', tone: 'primary' })
      + '<span class="luma-form-err" id="ext-hub-sigCheckError" role="alert" res-prop="error"></span>')
    + '</div>';

  static CHECK_FIELD = '<div class="luma-field"><label class="luma-field-label" res-prop="label"></label>'
    + '<input type="text" class="luma-field-input" res-prop="value" res-attr="{ \'data-field\': key, \'aria-label\': label, placeholder: placeholder }"></div>';

  static TEMPLATES = {
    ...HubSettingsTemplates.TEMPLATES,
    sigCheckField: SignalSourcesSection.CHECK_FIELD,
    'hubRowLine:note': SignalSourcesSection.NOTE_LINE,
    'hubRowLine:error': SignalSourcesSection.ERROR_LINE,
    'hubSourceRow:tagForm': SignalSourcesSection.TAG_FORM,
    'hubSourceRow:checkForm': SignalSourcesSection.CHECK_FORM,
    sigNoTags: UiParts.empty('No sources tagged yet. When something that looks automated arrives, you are asked once whether it is a machine signal.', { plain: true }),
    sigNoReporters: UiParts.empty('No reporters yet. Add one for each script or monitor that should report into the Hub.', { plain: true }),
    sigNoChecks: UiParts.empty('No checks yet. A check looks at one thing on a schedule (a web address, a tool\'s answer) and reports when it finds a failure.', { plain: true }),
  };

  constructor(tab) {
    super(tab);
    this._tags = [];
    this._reporters = [];
    this._checks = [];
    this._checkEntries = [];
    this._checkKinds = [];
    this._contexts = [];
    this._rejection = null;
    this._baseUrl = '';
    this._view = null;
    this._editing = null;
    this._checkForm = null;
    this._checkInterval = null;
    this._reporterMode = 'button';
    this._newToken = null;
  }

  html() {
    return HubSettingsTemplates.host('sigSection');
  }

  bind(container) {
    super.bind(container);
    this._view = new ResonantView({
      markup: SignalSourcesSection.MARKUP,
      templates: SignalSourcesSection.TEMPLATES,
      state: {
        tags: [], reporters: [], checks: [], newCheck: [], refusedText: '', reporterMode: 'button', canAddCheck: false, checkFormOpen: false,
        token: { line: '', value: '', usage: '' },
        reporter: SignalSourcesSection._emptyReporter(), reporterError: '',
        kindOptions: SignalSourcesSection.KINDS, natureOptions: SignalSourcesSection.NATURES, contextOptions: [], checkKindOptions: [],
      },
      handlers: {
        action: (entry) => this._onAction(entry),
        cancelTag: () => { this._editing = null; this._draw(); },
        saveTag: (row) => this._saveTag(row),
        addReporter: () => this._setReporterMode('form'),
        cancelReporter: () => this._setReporterMode('button'),
        createReporter: () => this._createReporter(),
        copyToken: (item, event) => this._copyToken(event.currentTarget),
        doneToken: () => { this._newToken = null; this._setReporterMode('button'); },
        addCheck: () => this._openCheckForm(null),
        cancelCheck: () => this._closeCheckForm(),
        saveCheck: (row) => this._saveCheck(row),
        checkKindChanged: (row) => this._kindChanged(row),
      },
    }).mount(this.$('sigSection'));
  }

  unbind() {
    this._view = null;
    this._checkInterval = null;
    super.unbind();
  }

  async load() {
    if (!this._root) return;
    const [tags, reporters, checks, checkEntries, checkKinds, contexts, rejection, info] = await Promise.all([
      this._assistant('SourceTagger.list'),
      this._assistant('ReporterRegistry.list'),
      this._assistant('CheckScheduler.list'),
      this._assistant('CheckScheduler.entries'),
      this._assistant('CheckScheduler.kinds'),
      this.call('listContexts').catch(() => ({})),
      this._assistant('SignalIntake.lastRejection').catch(() => null),
      this.call('getInboundInfo').catch(() => ({})),
    ]);
    this._tags = tags || [];
    this._reporters = reporters || [];
    this._checks = checks || [];
    this._checkEntries = checkEntries || [];
    this._checkKinds = checkKinds || [];
    this._contexts = (contexts && contexts.contexts) || [];
    this._rejection = rejection && rejection.at ? rejection : null;
    this._baseUrl = (info && info.baseUrl) || '';
    this._draw();
  }

  async _assistant(method, args = []) {
    const reply = await this.call('assistant', method, args);
    return reply && typeof reply === 'object' && !Array.isArray(reply) && 'result' in reply ? reply.result : reply;
  }

  _draw() {
    if (!this._view) return;
    const editingCheck = this._checkForm && this._checkForm.id;
    this._view.set({
      contextOptions: [{ value: '', label: 'No context' }, ...this._contexts.map((context) => ({ value: context.id, label: context.name }))],
      checkKindOptions: this._checkKinds.map((kind) => ({ value: kind.type, label: kind.label })),
      tags: this._tags.map((tag) => (tag.sourceKey === this._editing ? this._tagFormRow(tag) : this._tagRow(tag))),
      reporters: this._reporters.map((reporter) => this._reporterRow(reporter)),
      refusedText: this._rejection ? `A call with an unknown or revoked token was refused ${SignalSourcesSection._when(this._rejection.at)}.` : '',
      checks: this._checks.map((check) => (check.id === editingCheck ? this._keptCheckForm(check.id) : this._checkRow(check))),
      newCheck: this._checkForm && !editingCheck ? [this._keptCheckForm(SignalSourcesSection.NEW_CHECK)] : [],
      checkFormOpen: !!this._checkForm,
      canAddCheck: this._checkKinds.length > 0,
      reporterMode: this._reporterMode,
    });
    this._view.flush();
    this._mountCheckInterval();
  }


  _tagRow(tag) {
    return {
      key: `tag|${tag.sourceKey}`,
      kind: 'plain',
      attrs: { 'data-tag': tag.sourceKey },
      dot: '',
      name: SignalSourcesSection.sourceLabel(tag),
      badges: [],
      actions: [HubSettingsTemplates.action('edit-tag', 'Edit', tag.sourceKey), HubSettingsTemplates.action('remove-tag', 'Remove', tag.sourceKey)],
      lines: SignalSourcesSection._lines(this._speaksFor(tag), false),
    };
  }

  _tagFormRow(tag) {
    return {
      key: `tagForm|${tag.sourceKey}`,
      kind: 'tagForm',
      attrs: { 'data-tag': tag.sourceKey },
      name: SignalSourcesSection.sourceLabel(tag),
      tag,
      sourceKind: tag.sourceKind || '',
      signalNature: tag.signalNature || '',
      contextId: tag.contextId || '',
      system: tag.system || '',
      error: '',
    };
  }

  _speaksFor(tag) {
    const kind = SignalSourcesSection._labelOf(SignalSourcesSection.KINDS, tag.sourceKind);
    const nature = SignalSourcesSection._labelOf(SignalSourcesSection.NATURES, tag.signalNature).toLowerCase();
    const about = [tag.system ? `about ${tag.system}` : '', `for ${this._contextName(tag.contextId)}`].filter(Boolean).join(' ');
    return `${kind}, ${nature}, ${about}`;
  }

  _saveTag(row) {
    const { tag } = row;
    return this._inline(row, async () => {
      await this._assistant('SourceTagger.tag', [{
        sourceKey: tag.sourceKey, label: tag.label, sourceKind: row.sourceKind, signalNature: row.signalNature,
        contextId: row.contextId || null, system: String(row.system || '').trim(),
      }]);
      this._editing = null;
    });
  }

  async _removeTag(row, sourceKey) {
    const ok = await Dialogs.confirm('Stop treating this source as a machine signal? Its next messages arrive as a person\'s again.');
    if (ok) await this._inline(row, () => this._assistant('SourceTagger.untag', [sourceKey]));
  }


  _reporterRow(reporter) {
    return {
      key: `reporter|${reporter.id}`,
      kind: 'source',
      attrs: { 'data-reporter': reporter.id },
      dot: reporter.revokedAt ? '' : (reporter.lastSeenAt ? 'ok' : ''),
      name: reporter.name,
      badges: [],
      actions: reporter.revokedAt ? [] : [HubSettingsTemplates.action('revoke', 'Revoke', reporter.id)],
      lines: SignalSourcesSection._lines(this._reporterMeta(reporter), true),
    };
  }

  _reporterMeta(reporter) {
    const kind = SignalSourcesSection._labelOf(SignalSourcesSection.KINDS, reporter.sourceKind);
    const about = `${kind}${reporter.system ? ` about ${reporter.system}` : ''} for ${this._contextName(reporter.contextId)}`;
    if (reporter.revokedAt) return `${about}. Revoked ${SignalSourcesSection._when(reporter.revokedAt)}.`;
    return `${about}. ${reporter.lastSeenAt ? `Last reported ${SignalSourcesSection._when(reporter.lastSeenAt)}` : 'Has not reported yet'}.`;
  }

  static _emptyReporter() {
    return { name: '', sourceKind: 'ScheduledTask', contextId: '', system: '' };
  }

  _setReporterMode(mode) {
    this._reporterMode = mode;
    const token = this._newToken;
    this._view.set({
      reporterMode: mode,
      reporterError: '',
      token: {
        line: token ? `Token for ${token.name}. It is shown once: only a fingerprint of it is kept, so copy it now.` : '',
        value: token ? token.token : '',
        usage: `POST ${this._baseUrl}${SignalSourcesSection.REPORT_PATH}`,
      },
    });
    if (mode === 'form') this._view.set({ reporter: SignalSourcesSection._emptyReporter() });
    this._view.flush();
  }

  async _createReporter() {
    const form = this._view.state.reporter;
    const text = (name) => String(form[name] || '').trim();
    try {
      const created = await this._assistant('ReporterRegistry.register', [{
        name: text('name'), sourceKind: form.sourceKind, contextId: form.contextId || null, system: text('system'),
      }]);
      this._newToken = { name: created.reporter.name, token: created.token };
    } catch (err) {
      this._view.set({ reporterError: (err && err.message) || String(err) });
      return;
    }
    this._setReporterMode('token');
    await this._reload();
  }

  async _revoke(row, reporterId) {
    const ok = await Dialogs.confirm('Revoke this reporter? Its token stops working at once.');
    if (ok) await this._inline(row, () => this._assistant('ReporterRegistry.revoke', [reporterId]));
  }

  async _copyToken(button) {
    try {
      await navigator.clipboard.writeText(this._newToken.token);
      SavedBadge.flash(button, 'Copied');
    } catch (_) {
      this._tab.notify('Could not copy to the clipboard.', false);
    }
  }


  _checkRow(check) {
    const entry = this._checkEntries.find((candidate) => candidate.id === check.id);
    return {
      key: `check|${check.id}`,
      kind: 'source',
      attrs: { 'data-check': check.id },
      dot: SignalSourcesSection._checkDot(check),
      name: check.name || check.id,
      badges: [],
      actions: entry ? [HubSettingsTemplates.action('edit-check', 'Edit', check.id), HubSettingsTemplates.action('remove-check', 'Remove', check.id)] : [],
      lines: SignalSourcesSection._lines(this._checkMeta(check), true),
    };
  }

  _keptCheckForm(id) {
    const list = id === SignalSourcesSection.NEW_CHECK ? this._view.state.newCheck : this._view.state.checks;
    const open = list.find((row) => row.key === `checkForm|${id}`);
    return open || this._checkFormRow(id);
  }

  _checkFormRow(id) {
    const draft = this._checkForm;
    return {
      key: `checkForm|${id}`,
      kind: 'checkForm',
      attrs: { 'data-check-form': id },
      name: draft.id ? (draft.name || draft.id) : 'New check',
      checkType: draft.type || '',
      checkName: draft.name || '',
      contextId: draft.contextId || '',
      system: draft.system || '',
      declared: this._declaredFields(draft.type, draft),
      error: '',
    };
  }

  _declaredFields(type, draft) {
    const kind = this._kindOf(type);
    return (kind ? kind.fields : []).map((field) => ({
      key: `check:${field.key}`,
      label: field.label,
      placeholder: field.placeholder || '',
      value: draft[field.key] == null ? '' : String(draft[field.key]),
    }));
  }

  _kindOf(type) {
    return this._checkKinds.find((kind) => kind.type === type) || null;
  }

  _openCheckForm(checkId) {
    const entry = checkId ? this._checkEntries.find((candidate) => candidate.id === checkId) : null;
    this._checkForm = entry ? { ...entry } : { type: this._checkKinds[0] && this._checkKinds[0].type, contextId: null };
    this._checkInterval = null;
    this._draw();
  }

  _closeCheckForm() {
    this._checkForm = null;
    this._checkInterval = null;
    this._draw();
  }

  _mountCheckInterval() {
    if (!this._checkForm || this._checkInterval) return;
    const slot = this.$$('[data-check-form] [data-interval-slot]')[0];
    if (!slot) return;
    this._checkInterval = IntervalPicker.mount(slot, this._checkForm.intervalMs || IntervalPicker.PRESETS[1].value, { id: SignalSourcesSection.CHECK_INTERVAL_ID });
  }

  _kindChanged(row) {
    const draft = this._readCheckForm(row);
    for (const field of (this._kindOf(this._checkForm.type) || { fields: [] }).fields) delete draft[field.key];
    this._checkForm = draft;
    row.declared = this._declaredFields(draft.type, draft);
  }

  _readCheckForm(row) {
    const draft = { ...this._checkForm, type: row.checkType, name: row.checkName, contextId: row.contextId || null, system: row.system };
    if (this._checkInterval) draft.intervalMs = this._checkInterval.get();
    for (const field of row.declared) draft[field.key.slice('check:'.length)] = field.value;
    return draft;
  }

  async _saveCheck(row) {
    const draft = this._readCheckForm(row);
    try {
      await this._assistant('CheckScheduler.save', [draft]);
    } catch (error) {
      this._checkForm = draft;
      row.error = (error && error.message) || String(error);
      return;
    }
    this._checkForm = null;
    this._checkInterval = null;
    await this.load();
  }

  async _removeCheck(row, checkId) {
    const ok = await Dialogs.confirm('Remove this check? It stops at once and its schedule is forgotten.');
    if (ok) await this._inline(row, () => this._assistant('CheckScheduler.remove', [checkId]));
  }

  _checkMeta(check) {
    const about = `${check.system ? `About ${check.system} for` : 'For'} ${this._contextName(check.contextId)}, ${IntervalPicker.format(check.intervalMs)}`;
    return `${about}. ${SignalSourcesSection._checkResult(check)}`;
  }

  static _checkResult(check) {
    if (!check.enabled) return 'Paused.';
    if (!check.lastRunAt) return 'Not run yet.';
    if (check.lastStatus === 'Error') return `Could not run ${SignalSourcesSection._when(check.lastRunAt)}: ${check.lastError}${check.failingSince ? ` (failing since ${TimeText.formatTime(check.failingSince)})` : ''}.`;
    if (check.lastStatus === 'Failing') return `Failing since ${TimeText.formatTime(check.failingSince || check.lastRunAt)}, last checked ${SignalSourcesSection._when(check.lastRunAt)}.`;
    return `Healthy, checked ${SignalSourcesSection._when(check.lastRunAt)}.`;
  }

  static _checkDot(check) {
    if (!check.enabled || !check.lastRunAt) return '';
    return { Healthy: 'ok', Failing: 'bad', Error: 'warn' }[check.lastStatus] || '';
  }


  _onAction(entry) {
    const row = this._rowOf(entry.target, entry.id);
    const actions = {
      'edit-tag': () => { this._editing = entry.target; this._draw(); },
      'remove-tag': () => this._removeTag(row, entry.target),
      revoke: () => this._revoke(row, entry.target),
      'edit-check': () => this._openCheckForm(entry.target),
      'remove-check': () => this._removeCheck(row, entry.target),
    };
    return actions[entry.id] ? actions[entry.id]() : undefined;
  }

  _rowOf(target, actionId) {
    const lists = { 'remove-tag': ['tags', 'tag'], revoke: ['reporters', 'reporter'], 'remove-check': ['checks', 'check'] };
    const [list, prefix] = lists[actionId] || [];
    return list ? this._view.state[list].find((row) => row.key === `${prefix}|${target}`) || null : null;
  }

  async _inline(row, fn) {
    try {
      await fn();
    } catch (err) {
      const message = (err && err.message) || String(err);
      if (row && 'error' in row) row.error = message;
      else if (row && row.lines) row.lines.find((line) => line.kind === 'error').text = message;
      else this._tab.notify(message, false);
      return;
    }
    await this._reload();
  }

  async _reload() {
    try {
      await this.load();
    } catch (err) {
      this._tab.notify((err && err.message) || String(err), false);
    }
  }

  _contextName(contextId) {
    const context = this._contexts.find((candidate) => candidate.id === contextId);
    return context ? context.name : 'no context';
  }

  static sourceLabel(tag) {
    if (tag.label) return tag.label;
    const [app, , ...name] = String(tag.sourceKey || '').split('|');
    return name.length ? `${name.join('|')} on ${app}` : tag.sourceKey;
  }

  static _lines(note, dotted) {
    return [HubSettingsTemplates.line('note', note, { dotted }), HubSettingsTemplates.line('error', '', { key: 'error' })];
  }

  static _tokenCallout() {
    return '<div class="luma-callout ext-mt-8" role="status" res-display="reporterMode === \'token\'">'
      + '<div res="token.line"></div>'
      + '<div class="ext-form-row-inline ext-mt-8">'
      + '<input type="text" class="luma-field-input" id="ext-hub-sigToken" readonly style="font-family:var(--font-mono)" res="token.value">'
      + HubSettingsTemplates.button('Copy', 'copyToken', { action: 'copy-token' })
      + HubSettingsTemplates.button('Done', 'doneToken', { action: 'done-token' })
      + '</div>'
      + '<div class="luma-field-help">Send reports with <code class="luma-code-inline" res="token.usage"></code> and the header <code class="luma-code-inline">X-Hub-Reporter-Token</code>, or give the token to an agent for the <code class="luma-code-inline">hub_report_signal</code> tool.</div>'
      + '</div>';
  }

  static _reporterForm() {
    return '<div class="ext-mt-8" data-reporter-form res-display="reporterMode === \'form\'">'
      + '<div class="ext-form-grid" res="reporter">'
      + SignalSourcesSection._field('Name', SignalSourcesSection._input('reporterName', 'Name', 'name', 'for example Nightly import job'))
      + SignalSourcesSection._field('Kind', SignalSourcesSection._select('reporterKind', 'Kind', 'sourceKind', 'kindOptions'))
      + SignalSourcesSection._field('Context', SignalSourcesSection._select('reporterContext', 'Context', 'contextId', 'contextOptions'))
      + SignalSourcesSection._field('System it reports on', SignalSourcesSection._input('reporterSystem', 'System it reports on', 'system', 'for example imports'))
      + '</div>'
      + HubSettingsTemplates.buttons(HubSettingsTemplates.button('Cancel', 'cancelReporter', { action: 'cancel-reporter' })
        + HubSettingsTemplates.button('Create', 'createReporter', { action: 'create-reporter', tone: 'primary' }))
      + '<div class="luma-form-err" data-role="error" role="alert" res="reporterError"></div>'
      + '</div>';
  }

  static _select(field, label, prop, optionsVar, more = '') {
    return `<select class="luma-field-input" data-field="${field}" aria-label="${HtmlEscaper.escape(label)}" res-prop="${prop}" res-options="${optionsVar}"${more ? ` ${more}` : ''}></select>`;
  }

  static _input(field, label, prop, placeholder) {
    return `<input type="text" class="luma-field-input" data-field="${field}" aria-label="${HtmlEscaper.escape(label)}" placeholder="${HtmlEscaper.escape(placeholder)}" res-prop="${prop}">`;
  }

  static _field(label, control) {
    return `<div class="luma-field"><label class="luma-field-label">${HtmlEscaper.escape(label)}</label>${control}</div>`;
  }

  static _labelOf(options, value) {
    const found = options.find((option) => option.value === value);
    return found ? found.label : String(value || '');
  }

  static _when(iso) {
    return TimeText.formatRelative(iso) || TimeText.formatTime(iso);
  }
}
