const ScriptedFake = require('./ScriptedFake');
const AssistantContext = require('../models/AssistantContext');
const AssistantContextKeeper = require('../correlation/AssistantContextKeeper');

class FakeAssistantContextKeeper extends ScriptedFake {
  constructor(options = {}) {
    super(options);
    this._context = null;
  }

  set(parts) {
    this._context = AssistantContext.from({ ...this._built().toJSON(), ...parts, builtAt: this._nowIso() });
    return this._context;
  }

  current() {
    return this._call('current', [], () => this._built());
  }

  refresh(at) {
    return this._call('refresh', [at], () => {
      this._context = this._built().with({ builtAt: at ? new Date(at).toISOString() : this._nowIso() });
      return this._context;
    });
  }

  remember({ item, triage = null, decision = null }) {
    return this._call('remember', [{ item, triage, decision }], () => {
      const recent = [{ item, triage, decision }, ...this._built().recent].slice(0, AssistantContextKeeper.RECENT_LIMIT);
      this.set({ recent });
    });
  }

  attach() {
    return this._call('attach', [], () => this._bus.subscribeAll(() => this.refresh()));
  }

  _built() {
    if (!this._context) this._context = AssistantContext.from({ builtAt: this._nowIso() });
    return this._context;
  }
}

module.exports = FakeAssistantContextKeeper;
