import DefaultsOptions from '../../setup-ui/defaults/DefaultsOptions.js';
import ChatModals from '../common/ChatModals.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';
import TuneDialog from './TuneDialog.js';

export default class ModelTunePanel extends TuneDialog {
  static REQUEST_FIELDS = [
    { id: 'reasoningEffort', label: 'Thinking', kind: 'select', options: DefaultsOptions.EFFORT },
    { id: 'temperature', label: 'Temperature', kind: 'number', min: 0, max: 2, step: 0.05 },
    { id: 'maxReplyTokens', label: 'Reply limit', kind: 'number', min: 1, step: 256, suffix: 'tokens' },
    { id: 'topP', label: 'Top P', kind: 'number', min: 0.01, max: 1, step: 0.01 },
    { id: 'topK', label: 'Top K', kind: 'number', min: 0, max: 1000, step: 1 },
    { id: 'minP', label: 'Min P', kind: 'number', min: 0, max: 1, step: 0.005 },
    { id: 'repeatPenalty', label: 'Repeat penalty', kind: 'number', min: 0.5, max: 2, step: 0.01 },
    { id: 'presencePenalty', label: 'Presence penalty', kind: 'number', min: -2, max: 2, step: 0.1 },
    { id: 'maxParallelToolCalls', label: 'Parallel tools', kind: 'number', min: 1, max: 8, step: 1, suffix: 'at once',
      hint: 'How many tool calls from one reply may run together (only reads overlap; writes still go one by one). '
        + 'One is the measured default: on a 27B model, more made runs slower and less accurate.' },
    { id: 'agentTimeoutMinutes', label: 'Run timeout', kind: 'number', min: 0, max: 240, step: 1, suffix: 'minutes',
      hint: 'How long one Tools-on turn may run before it stops and asks you to send "continue"; time spent inside '
        + 'tools does not count. 0 means no limit. A mode that needs longer (Code, say) keeps its own.' },
    { id: 'agentMaxIterations', label: 'Run steps', kind: 'number', min: 1, max: 400, step: 1, suffix: 'steps',
      hint: 'How many replies (each with its tool calls) one Tools-on turn may take before it stops. '
        + 'A mode that needs more keeps its own.' },
  ];

  static SAMPLER_IDS = ['topP', 'topK', 'minP', 'repeatPenalty', 'presencePenalty'];

  static LAUNCH_FIELDS = [
    { id: 'kvCacheType', label: 'KV cache', kind: 'select', options: [
      { id: 'f16', label: 'Full (f16)' },
      { id: 'q8_0', label: 'Half (q8_0)' },
    ] },
  ];

  constructor(ctx) {
    super();
    this._ctx = ctx;
  }

  static available(api) {
    return !!(api && api.modelSettings && api.modelSettings.get);
  }

  async open(ref, label, { highlight = null } = {}) {
    const { api } = this._ctx;
    const r = await api.modelSettings.get(ref);
    if (!(r && r.success && r.view)) return;
    this._view = r.view;
    this._label = label || ref;
    const card = this._show(this._ctx.root, this._cardHtml());
    if (r.view.profile) card.querySelector('[data-tune-name]').value = r.view.profile.name;
    const flags = card.querySelector('[data-field="launchFlags"]');
    if (flags) flags.value = r.view.model.launchFlags || '';
    if (highlight) this._outline(highlight);
  }

  _cardHtml() {
    return this._headHtml()
      + '<div class="cm-tune-rows">' + ModelTunePanel.REQUEST_FIELDS.map((f) => this._rowHtml(f, this._ownValue(f.id))).join('') + '</div>'
      + this._sourceHtml()
      + (this._showsLaunch() ? this._launchHtml() : '')
      + this._footHtml();
  }

  _sourceHtml() {
    const v = this._view;
    const source = !v.profile && v.model && v.model.overrides ? v.model.overrides.settingsSource : '';
    if (!source) return '';
    return '<div class="cm-tune-source" data-tune-source>Some values here were filled in from ' + HtmlEscaper.escape(source)
      + '. Change or clear any of them.</div>';
  }

  _headHtml() {
    const esc = HtmlEscaper.escape;
    const v = this._view;
    if (v.profile) {
      return '<div class="cm-modal-title">Profile</div>'
        + '<input class="cm-modal-input cm-tune-name" data-tune-name maxlength="60" aria-label="Profile name" />'
        + '<p class="cm-tune-intro">A named variant of <b>' + esc(this._baseLabel()) + '</b>. Pick it anywhere a model is picked, '
        + 'agents included. Fields left on Inherit use that model\'s settings.</p>';
    }
    return '<div class="cm-modal-title">Tune <span class="cm-tune-model">' + esc(this._label) + '</span></div>'
      + '<p class="cm-tune-intro">Applies wherever this model is used. Fields left on Inherit follow your defaults.</p>';
  }

  _launchHtml() {
    const launch = ModelTunePanel.LAUNCH_FIELDS.map((f) => this._rowHtml(f, this._ownValue(f.id))).join('');
    const flags = '<div class="cm-tune-row' + (this._view.model.launchFlags ? ' set' : '') + '">'
      + '<label class="cm-tune-label" for="cm-tune-flags">Extra flags</label>'
      + '<input id="cm-tune-flags" class="cm-modal-input" data-field="launchFlags" spellcheck="false" placeholder="none, e.g. --mlock" />'
      + '</div>';
    return '<div class="cm-tune-section">When this model loads <span>applies on its next load</span></div>'
      + '<div class="cm-tune-rows">' + launch + flags + '</div>';
  }

  _footHtml() {
    const left = this._view.profile
      ? '<button class="cm-modal-btn cm-tune-left" data-act="delete">Delete profile</button>'
      : '<button class="cm-modal-btn cm-tune-left" data-act="profile" title="Save these values as a separate named profile; this model stays as it is">Save as profile…</button>';
    return '<div class="cm-modal-actions">' + left
      + '<button class="cm-modal-btn" data-act="cancel">Cancel</button>'
      + '<button class="cm-modal-btn primary" data-act="save">Save</button></div>';
  }

  _inheritText(field) {
    const v = this._view;
    const fromModel = v.profile ? v.model.overrides[field.id] : undefined;
    const value = fromModel !== undefined ? fromModel : v.defaults[field.id];
    const shown = ModelTunePanel._valueText(field, value);
    return 'Inherit (' + (fromModel !== undefined ? 'model: ' : '') + shown + ')';
  }

  static _valueText(field, value) {
    if (field.id === 'temperature' && value == null) return 'chat mode decides';
    if (field.id === 'maxReplyTokens' && value == null) return 'no limit';
    if (ModelTunePanel.SAMPLER_IDS.includes(field.id) && value == null) return 'model default';
    if (field.id === 'maxParallelToolCalls' && value == null) return 'one at a time';
    if (field.id === 'agentTimeoutMinutes' && value === 0) return 'no limit';
    if (field.id === 'kvCacheType' && value == null) return 'Full (f16)';
    if (field.kind === 'select') {
      const hit = field.options.find((o) => o.id === value);
      return hit ? hit.label : String(value);
    }
    return String(value);
  }

  _ownValue(fieldId) {
    const v = this._view;
    const layer = v.profile ? v.profile.overrides : v.model.overrides;
    return layer[fieldId];
  }

  _showsLaunch() {
    return this._view.isLocal && !this._view.profile;
  }

  _baseLabel() {
    const { state } = this._ctx;
    const base = (state.models || []).find((m) => m.ref === this._view.baseRef);
    return base ? base.label : this._view.baseRef;
  }

  _onAct(action) {
    if (action === 'profile') this._saveAsProfile();
    else if (action === 'delete') this._deleteProfile();
  }

  async _save() {
    const { api } = this._ctx;
    const v = this._view;
    const overrides = this._formOverrides(ModelTunePanel.REQUEST_FIELDS);
    const source = !v.profile && v.model && v.model.overrides ? v.model.overrides.settingsSource : '';
    if (source && ['temperature', ...ModelTunePanel.SAMPLER_IDS].some((id) => overrides[id] !== undefined)) overrides.settingsSource = source;
    let r;
    if (v.profile) {
      const name = this._back.querySelector('[data-tune-name]').value.trim();
      r = await api.modelSettings.saveProfile({ id: v.profile.id, name, baseRef: v.baseRef, overrides });
    } else {
      const launch = this._showsLaunch() ? this._formOverrides(ModelTunePanel.LAUNCH_FIELDS) : {};
      const flags = this._back.querySelector('[data-field="launchFlags"]');
      r = await api.modelSettings.setModel(v.baseRef, {
        overrides: { ...overrides, ...launch },
        ...(flags ? { launchFlags: flags.value } : {}),
      });
    }
    if (!(r && r.success)) { this._showError(r && r.error); return; }
    this._close();
    await this._refresh();
  }

  async _saveAsProfile() {
    const { api } = this._ctx;
    const name = await this._nested(() => ChatModals.prompt(this._ctx.root, 'Name this profile (for example "Precise" or "Creative")', ''));
    if (!name) return;
    const r = await api.modelSettings.saveProfile({ name, baseRef: this._view.baseRef, overrides: this._formOverrides(ModelTunePanel.REQUEST_FIELDS) });
    if (!(r && r.success && r.profile)) { this._showError(r && r.error); return; }
    this._close();
    await this._refresh();
    this._ctx.models.selectRef(r.profile.ref);
  }

  async _deleteProfile() {
    const { api, state } = this._ctx;
    const v = this._view;
    const ok = await this._nested(() => ChatModals.confirm(this._ctx.root,
      'Delete the profile "' + v.profile.name + '"? Chats and agents using it fall back to another model.',
      { danger: true, confirmLabel: 'Delete' }));
    if (!ok) return;
    const r = await api.modelSettings.deleteProfile(v.profile.id);
    if (!(r && r.success)) { this._showError(r && r.error); return; }
    const wasSelected = state.modelRef === v.selectedRef;
    this._close();
    await this._refresh();
    if (wasSelected) this._ctx.models.selectRef(v.baseRef);
  }

  async _refresh() {
    await this._ctx.models.refresh();
    if (this._ctx.thinkPill && this._ctx.thinkPill.load) this._ctx.thinkPill.load();
  }
}
