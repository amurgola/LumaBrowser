export default class ThinkPill {
  constructor(ctx) {
    this._ctx = ctx;
    this._seq = 0;
    this._capsFor = null;
    this._capsKnown = false;
  }

  syncToModel() {
    if (this._key() !== this._capsFor) this.load();
  }

  async load(opts) {
    const key = this._key();
    const skipCaps = !!(opts && opts.onlyIfUnknown) && this._capsKnown && this._capsFor === key;
    const seq = ++this._seq;
    if (!skipCaps) {
      const { caps, remembered } = await this._fetchCaps();
      if (seq !== this._seq) return;
      this._applyCaps(key, caps, remembered);
    }
    await this._loadDefault();
    this.render();
  }

  render() {
    const { state } = this._ctx;
    const dial = state.thinkDial;
    if (!state.thinkSupported || !dial || !dial.length) {
      this._ctx.composer.draw({ effortShown: false, effortInherited: false, effortTitle: '', effortSegments: [] });
      return;
    }
    this._ctx.composer.draw(this._dialState(dial));
  }

  pick(segment) {
    if (segment.off) return;
    const { state } = this._ctx;
    state.reasoningEffort = (state.reasoningEffort === segment.id) ? null : segment.id;
    this._persist();
    this.render();
  }

  static labelFor(dial, id) {
    const hit = (dial || []).find((d) => d.id === id);
    return hit ? hit.short : id;
  }

  _key() {
    const { state } = this._ctx;
    const lm = this._ctx.models.selectedLocal();
    return String(state.modelRef || '') + '|' + (lm ? lm.path : '');
  }

  async _fetchCaps() {
    const { api, state } = this._ctx;
    try {
      const lm = this._ctx.models.selectedLocal();
      const sel = state.models.find((m) => m.ref === state.modelRef);
      if (api.getModelCaps && (lm || (sel && sel.isLocal))) {
        try {
          const r = await api.getModelCaps(lm ? lm.path : undefined);
          if (r && r.success) return { caps: r.caps || null, remembered: true };
        } catch (_) {}
      }
      const st = api.getServerStatus ? await api.getServerStatus() : null;
      return { caps: (st && st.caps) || null, remembered: false };
    } catch (_) {
      return { caps: null, remembered: false };
    }
  }

  _applyCaps(key, caps, remembered) {
    const { state } = this._ctx;
    this._capsFor = key;
    this._capsKnown = remembered && !!(caps && typeof caps.reasoningEffort === 'boolean');
    state.thinkSupported = !!(caps && caps.reasoningEffort);
    state.thinkDial = (caps && Array.isArray(caps.reasoningDial)) ? caps.reasoningDial : null;
  }

  async _loadDefault() {
    const { api, state } = this._ctx;
    try {
      state.thinkHostDecides = this._onPairedHost();
      const d = !state.thinkHostDecides && api.getDefaults ? await api.getDefaults() : null;
      state.thinkDefault = (d && d.noThink) ? 'off' : ((d && d.reasoningEffort) || 'default');
      state.thinkDefaultFrom = 'Setup';
      const tuned = await this._tunedEffort();
      if (tuned) { state.thinkDefault = tuned; state.thinkDefaultFrom = 'this model\'s Tune settings'; }
    } catch (_) {
      state.thinkDefault = 'default';
    }
  }

  _onPairedHost() {
    const { state } = this._ctx;
    const row = (state.models || []).find((m) => m.ref === state.modelRef);
    const base = row && row.isProfile ? (state.models || []).find((m) => m.ref === row.baseRef) : row;
    return !!(base && base.peer);
  }

  async _tunedEffort() {
    const { api, state } = this._ctx;
    if (!(api.modelSettings && api.modelSettings.get && state.modelRef)) return null;
    const r = await api.modelSettings.get(state.modelRef);
    const v = r && r.success ? r.view : null;
    if (!v) return null;
    const own = v.profile ? v.profile.overrides.reasoningEffort : undefined;
    return own || v.model.overrides.reasoningEffort || null;
  }

  _dialState(dial) {
    const { state } = this._ctx;
    const active = state.reasoningEffort || state.thinkDefault || 'default';
    const inherited = !state.reasoningEffort;
    return {
      effortShown: true,
      effortInherited: inherited,
      effortTitle: this._title(dial, active, inherited),
      effortSegments: dial.map((d) => {
        const off = d.enabled === false;
        return { key: d.id, id: d.id, short: d.short, title: off && d.reason ? d.reason : d.label, on: d.id === active, off };
      }),
    };
  }

  _title(dial, active, inherited) {
    const { state } = this._ctx;
    const hostDecides = state.thinkHostDecides && state.thinkDefaultFrom === 'Setup';
    if (inherited) {
      return hostDecides
        ? 'Thinking budget for this chat. Nothing is chosen here, so the setting of the host applies.'
        : 'Thinking budget for this chat. Following your default (' + ThinkPill.labelFor(dial, active) + ') from ' + (state.thinkDefaultFrom || 'Setup') + '.';
    }
    return hostDecides
      ? 'Thinking budget for this chat only. Without a choice here the setting of the host applies.'
      : 'Thinking budget for this chat only. Your default is ' + ThinkPill.labelFor(dial, state.thinkDefault) + '.';
  }

  _persist() {
    const { api, state } = this._ctx;
    if (!state.activeId || !api.conv || !api.conv.setReasoningEffort) return;
    try { api.conv.setReasoningEffort(state.activeId, state.reasoningEffort); } catch (_) {}
  }
}
