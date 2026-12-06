const SiteSetupRegistry = require('./SiteSetupRegistry');
const SiteSetupTab = require('./SiteSetupTab');
const SiteSetupMode = require('./SiteSetupMode');
const AgentSetupRun = require('./AgentSetupRun');
const DirectSetupRun = require('./DirectSetupRun');

class SiteSetupService {
  static EVENT = 'site-setup:state';
  static SETTLE_MS = 400;
  static DONE_LINGER_MS = 8000;
  static BUSY = 'Another setup is still running. Wait for it to finish, then try again.';
  static NO_MODEL = 'No language model is set up, and this setup needs one.';
  static ENDED_PHASES = ['done', 'failed'];

  constructor({ registry = SiteSetupRegistry.shared, dismissals, model, getRouter = () => null, getTabViewManager = () => null, modeRegistry = null, timers = { setTimeout, clearTimeout } }) {
    this._registry = registry;
    this._dismissals = dismissals;
    this._model = model;
    this._getRouter = getRouter;
    this._getTvm = getTabViewManager;
    this._timers = timers;
    this._states = new Map();
    this._runs = new Map();
    this._claimed = new Map();
    this._pending = new Map();
    this._generation = new Map();
    this._registry.onChange(() => this.refreshAll());
    if (modeRegistry) modeRegistry.register(new SiteSetupMode({ runFor: (id) => this.runFor(id) }).descriptor());
  }

  attachTabs(tvm) {
    if (!tvm || typeof tvm.on !== 'function') return;
    tvm.on('tabNavigated', (tabId) => this.refresh(tabId));
    tvm.on('tabClosed', (tabId) => this._forget(tabId));
  }

  async stateFor(tabId) {
    await this._evaluate(tabId);
    return this._states.get(tabId) || null;
  }

  refresh(tabId) {
    if (tabId == null) return;
    this._cancelPending(tabId);
    this._pending.set(tabId, this._timers.setTimeout(() => {
      this._pending.delete(tabId);
      this._evaluate(tabId).catch(() => {});
    }, SiteSetupService.SETTLE_MS));
  }

  refreshAll() {
    for (const tab of this._openTabs()) this.refresh(tab.id);
  }

  async act(tabId, action, text = '') {
    switch (action) {
      case 'start': return this._start(tabId);
      case 'dismiss': return this._setDismissed(tabId, true);
      case 'restore': return this._setDismissed(tabId, false);
      case 'stop': return this._withRun(tabId, (run) => run.stop());
      case 'continue': return this._withRun(tabId, (run) => run.answer('continue'));
      case 'submit': return this._withRun(tabId, (run) => run.answer('submit', text));
      case 'close': return this._close(tabId);
      default: return { success: false, error: `Unknown action "${action}".` };
    }
  }

  runFor(conversationId) {
    if (!conversationId) return null;
    for (const run of this._runs.values()) {
      if (run.conversationId === conversationId) return run;
    }
    return null;
  }


  async _evaluate(tabId) {
    const current = this._states.get(tabId);
    if (this._runs.has(tabId) || (current && SiteSetupService.ENDED_PHASES.includes(current.phase))) return;
    const generation = (this._generation.get(tabId) || 0) + 1;
    this._generation.set(tabId, generation);
    const tab = this._tab(tabId);
    const state = tab ? await this._offerState(tab) : null;
    if (this._generation.get(tabId) !== generation || this._runs.has(tabId)) return;
    this._set(tabId, state);
  }

  async _offerState(tab) {
    const model = this._model.current();
    for (const offer of this._registry.matching(tab.host)) {
      if (offer.agent && !model) continue;
      if (await SiteSetupService._isBound(offer, tab)) continue;
      const told = await SiteSetupService._plan(offer, tab);
      if (told) return this._describe(offer, tab, told, model);
    }
    return null;
  }

  _describe(offer, tab, { label, ...plan }, model) {
    return {
      tabId: tab.id,
      offerId: offer.id,
      phase: 'offer',
      label: label || offer.label,
      source: offer.source,
      plan,
      model: offer.agent && model ? { label: model.label, remote: model.remote } : null,
      dismissed: this._dismissals.has(offer.id, tab),
      activity: '',
      question: '',
      message: '',
    };
  }

  static async _isBound(offer, tab) {
    try {
      return !!(await offer.isBound(tab));
    } catch (_) {
      return true;
    }
  }

  static async _plan(offer, tab) {
    try {
      const plan = await offer.plan(tab);
      if (!plan) return null;
      const texts = (list) => (Array.isArray(list) ? list.map((text) => String(text || '').trim()).filter(Boolean) : []);
      return { label: String(plan.label || '').trim(), summary: String(plan.summary || '').trim(), steps: texts(plan.steps), warnings: texts(plan.warnings) };
    } catch (_) {
      return null;
    }
  }


  async _start(tabId) {
    const state = this._states.get(tabId);
    const offer = state && state.phase === 'offer' ? this._registry.get(state.offerId) : null;
    const tab = this._tab(tabId);
    if (!offer || !tab) return { success: false, error: 'This setup is no longer on offer.' };
    const refusal = this._refusal(offer);
    if (refusal) {
      this._set(tabId, { ...state, phase: 'failed', message: refusal });
      return { success: false, error: refusal };
    }
    const run = this._createRun(offer, tab, state);
    this._runs.set(tabId, run);
    run.start().then(() => this._onRunEnded(tabId, run, state));
    return { success: true };
  }

  _refusal(offer) {
    if (!offer.agent) return null;
    if (!this._model.current()) return SiteSetupService.NO_MODEL;
    return Array.from(this._runs.values()).some((run) => run instanceof AgentSetupRun) ? SiteSetupService.BUSY : null;
  }

  _createRun(offer, tab, state) {
    const report = (patch) => {
      if (patch.phase === 'done') this._claimed.set(tab.id, patch);
      else this._set(tab.id, { ...state, ...patch, dismissed: false });
    };
    if (!offer.agent) return new DirectSetupRun({ offer, tab, report });
    return new AgentSetupRun({ offer, tab, report, getRouter: this._getRouter, model: this._model.current(), plan: state.plan });
  }

  async _onRunEnded(tabId, run, state) {
    if (this._runs.get(tabId) !== run) return;
    const claimed = this._claimed.get(tabId);
    this._claimed.delete(tabId);
    const connected = claimed ? await this._connected(run) : false;
    if (this._runs.get(tabId) !== run) return;
    this._runs.delete(tabId);
    if (!claimed) return;
    this._set(tabId, { ...state, ...claimed, phase: connected ? 'done' : 'failed', dismissed: false });
    if (connected) this._timers.setTimeout(() => this._close(tabId), SiteSetupService.DONE_LINGER_MS);
  }

  async _connected(run) {
    const tab = this._tab(run.tab.id);
    return !!tab && SiteSetupService._isBound(run.offer, tab);
  }

  async _setDismissed(tabId, dismissed) {
    const state = this._states.get(tabId);
    const tab = this._tab(tabId);
    if (!state || !tab || state.phase !== 'offer') return { success: false };
    if (dismissed) this._dismissals.add(state.offerId, tab);
    else this._dismissals.remove(state.offerId, tab);
    this._set(tabId, { ...state, dismissed });
    return { success: true };
  }

  _withRun(tabId, fn) {
    const run = this._runs.get(tabId);
    if (!run) return { success: false };
    fn(run);
    return { success: true };
  }

  async _close(tabId) {
    const state = this._states.get(tabId);
    if (this._runs.has(tabId) || !state || !SiteSetupService.ENDED_PHASES.includes(state.phase)) return { success: false };
    this._states.delete(tabId);
    this._push(tabId, null);
    await this._evaluate(tabId);
    return { success: true };
  }


  _set(tabId, state) {
    const before = this._states.get(tabId) || null;
    if (JSON.stringify(before) === JSON.stringify(state || null)) return;
    if (state) this._states.set(tabId, state);
    else this._states.delete(tabId);
    this._push(tabId, state || null);
  }

  _push(tabId, state) {
    const tvm = this._getTvm();
    const win = tvm && typeof tvm.windowOfTab === 'function' ? tvm.windowOfTab(tabId) : null;
    if (!win || win.isDestroyed()) return;
    try { win.webContents.send(SiteSetupService.EVENT, { tabId, state }); } catch (_) {}
  }

  _forget(tabId) {
    this._cancelPending(tabId);
    const run = this._runs.get(tabId);
    if (run) run.stop();
    this._runs.delete(tabId);
    this._claimed.delete(tabId);
    this._states.delete(tabId);
    this._generation.delete(tabId);
  }

  _cancelPending(tabId) {
    if (this._pending.has(tabId)) this._timers.clearTimeout(this._pending.get(tabId));
    this._pending.delete(tabId);
  }

  _tab(tabId) {
    const tvm = this._getTvm();
    try {
      return tvm ? SiteSetupTab.of(tvm.getEntry(tabId)) : null;
    } catch (_) {
      return null;
    }
  }

  _openTabs() {
    const tvm = this._getTvm();
    try {
      return tvm && typeof tvm.getAllTabs === 'function' ? tvm.getAllTabs() : [];
    } catch (_) {
      return [];
    }
  }
}

module.exports = SiteSetupService;
