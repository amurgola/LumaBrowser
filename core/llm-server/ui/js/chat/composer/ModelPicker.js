import ComposerView from './ComposerView.js';
import ContextOptionText from './ContextOptionText.js';
import LocalModelRows from './LocalModelRows.js';
import ModelPickerCursor from './ModelPickerCursor.js';
import ModelPickerTemplates from './ModelPickerTemplates.js';
import ModelSettingsDetect from './ModelSettingsDetect.js';
import ModelTunePanel from './ModelTunePanel.js';
import ChatIcons from '../ChatIcons.js';
import PeerRouteText from './PeerRouteText.js';
import PopoverFit from '../common/PopoverFit.js';
import ModelTree from '../../models/ModelTree.js';
import ResonantView from '../../resonant/ResonantView.js';
import SelectMenuKeys from '../../select/SelectMenuKeys.js';

export default class ModelPicker {
  static MIN_POP = 220;

  static LIST_ID = 'cmModelList';

  static LIST = '<div class="cm-model-pick-body" res-onclick="res.swallow" res-onmousedown="res.holdFocus" res-onkeydown="res.key" res-onkeyup="res.keyUp">'
    + `<div class="luma-select-menu-filter" res-display="filterShown">${ChatIcons.search}`
    + '<input type="text" class="luma-select-menu-input" role="combobox" aria-expanded="true" aria-autocomplete="list" '
    + `aria-controls="${ModelPicker.LIST_ID}" aria-label="Filter models" autocomplete="off" spellcheck="false" placeholder="Filter" `
    + 'res-attr="{ \'aria-activedescendant\': activeId || null }" res-oninput="res.filter"></div>'
    + `<div class="cm-model-list" id="${ModelPicker.LIST_ID}" role="listbox" aria-label="Models" tabindex="-1" `
    + 'res-attr="{ \'aria-activedescendant\': activeId || null }" '
    + 'res="rows" res-use="pickerRow" res-use-by="kind" res-empty="pickerEmpty" res-container></div></div>';

  static LANDING_LINE = '<span res-display="known && !local && !peer">Chatting with </span>'
    + '<button class="cm-landing-model" type="button" aria-haspopup="listbox" title="Change the model or its context length" res-display="known" '
    + 'res-attr="{ \'data-kind\': local ? \'local\' : \'remote\' }" res-onclick="res.openLandingPicker">'
    + `<b res="name"></b><span class="cm-caret">${ChatIcons.chevron}</span></button>`
    + '<span res-display="known && local"> runs on this machine. Nothing you type leaves it.</span>'
    + '<span res-display="known && peer" res="peerSentence"></span>'
    + '<span res-display="known && !local && !peer">.</span>';

  constructor(ctx) {
    this._ctx = ctx;
    this._view = null;
    this._pop = null;
    this._cursor = null;
    this._openRef = null;
    this._landingViews = new WeakMap();
    this._detect = new ModelSettingsDetect(ctx, () => this._redrawRows());
  }

  async refresh() {
    const { api } = this._ctx;
    try {
      const r = await api.listModels();
      if (r && r.success) this._applyList(r);
    } catch (_) {}
    this.loadLocal();
    this.renderPill();
  }

  async loadLocal() {
    const { api, state } = this._ctx;
    if (!api.getLocalModelOptions) return;
    try {
      const r = await api.getLocalModelOptions();
      if (!(r && r.success)) return;
      state.localModels = r.models || [];
      if (r.currentModelPath && r.currentContext) {
        const cur = state.localModels.find((m) => m.path === r.currentModelPath);
        if (cur && state.ctxByRef[cur.ref] == null) state.ctxByRef[cur.ref] = r.currentContext;
      }
      this.renderPill();
    } catch (_) {}
  }

  renderPill() {
    const label = this.currentLabel();
    this._ctx.gear.showModelLabel();
    this._renderLandingContext(label);
    this._ctx.thinkPill.syncToModel();
  }

  _renderLandingContext(label) {
    const { state, root } = this._ctx;
    const lm = this._selectedLocal();
    const values = { known: !!(lm || state.modelRef), local: !!lm, name: lm ? ModelTree.label(lm) : label, ...this._peerLine(lm) };
    root.querySelectorAll('[data-cm-landing-context]').forEach((line) => {
      if (!this._landingViews.has(line)) this._landingViews.set(line, this._mountLandingLine(line));
      this._landingViews.get(line).set(values).flush();
    });
  }

  _peerLine(localModel) {
    const { state } = this._ctx;
    const row = localModel ? null : state.models.find((m) => m.ref === state.modelRef);
    if (!(row && row.peer)) return { peer: false, peerSentence: '' };
    const name = (row.modelName || row.label) + (row.isProfile ? ' · ' + row.profileName : '');
    return { peer: true, name, peerSentence: PeerRouteText.sentence(row.route, row.peerName) };
  }

  _mountLandingLine(line) {
    return new ResonantView({
      markup: ModelPicker.LANDING_LINE,
      state: { known: false, local: false, peer: false, peerSentence: '', name: '' },
      handlers: {
        openLandingPicker: (_, event) => {
          event.stopPropagation();
          const button = event.currentTarget;
          if (button.querySelector('.cm-model-pop')) { this._closePicker(); return; }
          this.openPicker(button, true, { down: true });
        },
      },
    }).mount(line);
  }

  currentLabel() {
    const { state } = this._ctx;
    const lm = this._selectedLocal();
    if (lm) {
      const t = this.chosenCtx(lm);
      const profile = this._selectedProfile();
      return 'Local · ' + ModelTree.label(lm) + (profile ? ' · ' + profile.profileName : '')
        + (t ? ' · ' + ContextOptionText.ctxLabel(t) : '');
    }
    const m = state.models.find((x) => x.ref === state.modelRef);
    if (m) return m.label;
    return state.modelRef || 'No model';
  }

  chosenCtx(model) {
    const v = this._ctx.state.ctxByRef[model.ref];
    return v != null ? v : (model.recommendedTokens || null);
  }

  activeCtxWindow() {
    const { state } = this._ctx;
    if (state.lastUsage && state.lastUsage.window) return state.lastUsage.window;
    const lm = this._selectedLocal();
    return lm ? (this.chosenCtx(lm) || null) : null;
  }

  selectLocal(model, tokens) {
    const { api, state } = this._ctx;
    state.modelRef = model.ref;
    if (tokens) state.ctxByRef[model.ref] = tokens;
    try { api.setDefaults({ modelPath: model.path, contextSize: tokens || this.chosenCtx(model) || null }); } catch (_) {}
    try { api.setLastModelRef(model.ref); } catch (_) {}
    this._picked();
    this.renderPill();
    this._closePicker();
  }

  selectProfile(row) {
    const { api, state } = this._ctx;
    const base = row.isLocal ? state.localModels.find((m) => m.ref === row.baseRef) : null;
    state.modelRef = row.ref;
    if (base) {
      try { api.setDefaults({ modelPath: base.path, contextSize: this.chosenCtx(base) || null }); } catch (_) {}
    }
    try { api.setLastModelRef(row.ref); } catch (_) {}
    this._picked();
    this.renderPill();
    this._closePicker();
  }

  _picked() {
    const modeCtx = this._ctx.modeCtx;
    if (modeCtx) modeCtx.callHook('onModelPicked', this._ctx.state.modelRef, modeCtx.forHooks());
  }

  selectRef(ref) {
    const { state } = this._ctx;
    const local = state.localModels.find((m) => m.ref === ref);
    if (local) { this.selectLocal(local, this.chosenCtx(local)); return; }
    const row = state.models.find((m) => m.ref === ref);
    if (!row) return;
    if (row.isProfile) this.selectProfile(row);
    else this.selectRemote(row);
  }

  selectedLocal() {
    return this._selectedLocal();
  }

  selectRemote(m) {
    this._ctx.state.modelRef = m.ref;
    try { this._ctx.api.setLastModelRef(m.ref); } catch (_) {}
    this._picked();
    this.renderPill();
    this._closePicker();
  }

  openPicker(anchor, refresh, opts = {}) {
    this._ctx.popovers.closeAll();
    this._openRef = null;
    this._detect.forget();
    const rows = this._rows();
    if (!rows.some((row) => row.kind === 'local' || row.kind === 'remote')) return;
    const pop = this._mountPicker(anchor, opts.down);
    PopoverFit.fitWidth(pop, this._ctx.root, { grows: opts.down ? 'right' : 'left', minWidth: ModelPicker.MIN_POP });
    if (!opts.down) PopoverFit.fitScrolling(pop, this._ctx.root, ModelPicker.MIN_POP);
    const list = pop.querySelector('.cm-model-list');
    const sel = pop.querySelector('.cm-model-opt.sel');
    if (sel && list.scrollHeight > list.clientHeight) list.scrollTop = Math.max(0, sel.offsetTop - list.offsetTop - list.clientHeight / 3);
    if (this._cursor.filtering) pop.style.minWidth = Math.floor(pop.getBoundingClientRect().width) + 'px';
    if (!ModelPicker._isTouchOnly()) this._cursor.focus();
    if (refresh) this.loadLocal();
    this._ctx.popovers.arm(() => this._returnFocus());
  }

  _closePicker() {
    const wasOpen = !!(this._pop && this._pop.isConnected);
    this._ctx.popovers.closeAll();
    if (wasOpen) this._returnFocus();
  }

  _returnFocus() {
    const focused = document.activeElement;
    if ((focused && focused !== document.body) || ModelPicker._isTouchOnly()) return;
    this._ctx.composer.focus();
  }

  static _isTouchOnly() {
    if (typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(any-pointer: fine)').matches;
  }

  _mountPicker(anchor, down) {
    const pop = document.createElement('div');
    pop.className = 'cm-model-pop cm-model-pick' + (down ? ' cm-model-pop--down' : '');
    anchor.appendChild(pop);
    this._pop = pop;
    this._view = new ResonantView({
      markup: ModelPicker.LIST,
      templates: ModelPickerTemplates.TEMPLATES,
      state: { rows: [], filterShown: false, activeId: '' },
      handlers: this._pickerHandlers(),
    }).mount(pop);
    this._cursor = new ModelPickerCursor({ pop, view: this._view, readRows: () => this._rows() }).start();
    return pop;
  }

  _pickerHandlers() {
    const { state } = this._ctx;
    const local = (ref) => state.localModels.find((m) => m.ref === ref);
    const listed = (ref) => state.models.find((m) => m.ref === ref);
    return {
      swallow: (_, event) => event.stopPropagation(),
      holdFocus: (_, event) => { if (event.target.tagName !== 'INPUT') event.preventDefault(); },
      filter: (_, event) => this._cursor.filter(event.target.value),
      point: (row) => this._cursor.point(row.key),
      key: (_, event) => this._onKey(event),
      keyUp: (_, event) => ModelPicker._onKeyUp(event),
      pickLocal: (row) => { const m = local(row.ref); if (m) this.selectLocal(m, this.chosenCtx(m)); },
      pickRemote: (row) => { const m = listed(row.ref); if (m) this.selectRemote(m); },
      pickProfile: (row, event) => { event.stopPropagation(); const p = listed(row.ref); if (p) this.selectProfile(p); },
      pickContext: (chip, event) => { event.stopPropagation(); const m = local(chip.ref); if (m) this.pickContext(m, chip.tokens); },
      toggleContexts: (row, event) => { event.stopPropagation(); this._toggleContexts(row, event.currentTarget); },
      detect: (row, event) => { event.stopPropagation(); const m = local(row.ref); if (m) this._detectSettings(m, event.currentTarget.closest('.cm-local-block')); },
      tune: (row, event) => {
        event.stopPropagation();
        this._ctx.popovers.closeAll();
        new ModelTunePanel(this._ctx).open(row.tuneRef, row.tuneLabel);
      },
    };
  }

  _onKey(event) {
    event.stopPropagation();
    const intent = SelectMenuKeys.intent(event, { filtering: this._cursor.filtering });
    if (!intent || intent.kind === 'leave') return;
    if (['pick', 'type'].includes(intent.kind) && this._isOnButton(event.target)) return;
    event.preventDefault();
    if (intent.kind === 'close') this._closePicker();
    else if (intent.kind === 'pick') this._pickActive();
    else this._cursor.move(intent);
  }

  static _onKeyUp(event) {
    event.stopPropagation();
    if (event.key === ' ' && event.target.tagName === 'INPUT') event.preventDefault();
  }

  _isOnButton(target) {
    const button = target.closest('button');
    return !!button && this._pop.contains(button);
  }

  _pickActive() {
    const ref = this._cursor.activeRef;
    if (ref) this.selectRef(ref);
    else this._closePicker();
  }

  async _detectSettings(model, block) {
    await this._detect.run(model);
    const note = block && block.isConnected ? block.querySelector('.cm-detect-note') : null;
    if (note && typeof note.scrollIntoView === 'function') note.scrollIntoView({ block: 'nearest' });
  }

  _redrawRows() {
    if (this._pop && this._pop.isConnected) this._cursor.redraw();
  }

  _toggleContexts(row, toggle) {
    this._openRef = this._openRef === row.ref ? null : row.ref;
    this._cursor.redraw();
    const panel = this._openRef && toggle.closest('.cm-local-block').querySelector('.cm-ctx-panel');
    if (panel && typeof panel.scrollIntoView === 'function') panel.scrollIntoView({ block: 'nearest' });
  }

  _rows() {
    return new LocalModelRows(this, this._ctx).rows(this._openRef).concat(this._remoteRows());
  }

  _applyList(r) {
    const { state } = this._ctx;
    state.models = r.models || [];
    state.defaultRef = r.defaultRef || null;
    const standing = state.models.find((m) => m.ref === state.modelRef);
    if (!standing || (standing.current === false && !standing.isProfile)) {
      state.modelRef = state.defaultRef || (state.models[0] && state.models[0].ref) || null;
    }
    if (state.models.length) this._ctx.availability.set(true, '');
    else this._ctx.availability.set(false, ComposerView.NO_MODEL);
  }

  _selectedLocal() {
    const { state } = this._ctx;
    const profile = this._selectedProfile();
    const ref = profile ? profile.baseRef : state.modelRef;
    return state.localModels.find((m) => m.ref === ref);
  }

  _selectedProfile() {
    const { state } = this._ctx;
    const row = state.models.find((m) => m.ref === state.modelRef);
    return row && row.isProfile ? row : null;
  }

  profilesOf(baseRef) {
    return this._ctx.state.models.filter((m) => m.isProfile && m.baseRef === baseRef);
  }

  profileRows(profiles) {
    const modelRef = this._ctx.state.modelRef;
    return profiles.map((p) => ({ key: 'profile:' + p.ref, ref: p.ref, name: p.profileName, title: p.label, sel: p.ref === modelRef, ...this.tuneFields(p.ref, p.label) }));
  }

  tuneFields(ref, label) {
    return { canTune: ModelTunePanel.available(this._ctx.api), tuneTitle: 'Tune settings for ' + label, tuneRef: ref, tuneLabel: label };
  }

  detectFields(model) {
    return this._detect.fields(model);
  }

  _remoteRows() {
    const { state } = this._ctx;
    const groups = new Map();
    const into = (key, head, m, first = false) => {
      if (!groups.has(key)) groups.set(key, { head, models: [] });
      if (first) groups.get(key).models.unshift(m); else groups.get(key).models.push(m);
    };
    for (const m of state.models) {
      if (m.isLocal || m.isProfile || m.role === 'helper') continue;
      if (m.peer) into('peer:' + m.providerId, ModelPicker._peerHead(m), m);
      else into(m.providerType === 'anthropic' ? 'Anthropic' : 'Providers', null, m);
    }
    if (!state.localModels.length) {
      for (const m of state.models) {
        if (m.isLocal) into('Local', null, m, true);
      }
    }
    const rows = [];
    for (const [key, group] of groups) {
      rows.push({ key: 'group:' + key, kind: 'group', label: key, route: '', routeTone: '', routeTip: '', ...(group.head || {}) });
      for (const m of group.models) rows.push(this._remoteRow(m));
    }
    return rows;
  }

  static _peerHead(m) {
    return { label: m.peerName, route: PeerRouteText.chip(m.route), routeTone: PeerRouteText.tone(m.route), routeTip: PeerRouteText.tip(m.route, m.peerName) };
  }

  _remoteRow(m) {
    const profiles = m.isLocal ? [] : this.profileRows(this.profilesOf(m.ref));
    return {
      key: 'remote:' + m.ref, kind: 'remote', ref: m.ref, label: m.peer ? (m.modelName || m.label) : m.label, ready: !!m.ready, sel: m.ref === this._ctx.state.modelRef,
      hasProfiles: profiles.length > 0, profiles,
      ...(m.isLocal ? { canTune: false, tuneTitle: '', tuneRef: m.ref, tuneLabel: m.label } : this.tuneFields(m.ref, m.label)),
    };
  }

  pickContext(model, tokens) {
    const profile = this._selectedProfile();
    if (!(profile && profile.baseRef === model.ref)) { this.selectLocal(model, tokens); return; }
    this._ctx.state.ctxByRef[model.ref] = tokens;
    this.selectProfile(profile);
  }
}
