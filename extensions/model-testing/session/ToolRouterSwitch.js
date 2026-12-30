const CoreRequire = require('../CoreRequire');

const LlmDefaultsUpdater = CoreRequire.load('llm-server/ipc/LlmDefaultsUpdater');

class ToolRouterSwitch {
  static STATES = ['off', 'on'];
  static BOTH = 'both';
  static BAD_CHOICE = 'The tool router choice is on, off or both.';
  static START_WAIT_MS = 120000;
  static POLL_MS = 500;

  constructor({ llmServerService, updater = null, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) }) {
    this._svc = llmServerService;
    this._updater = updater || new LlmDefaultsUpdater(llmServerService);
    this._sleep = sleep;
    this._previous = null;
  }

  current() {
    return this._svc.groupRouter.isEnabled() ? 'on' : 'off';
  }

  describe() {
    return { current: this.current(), modelInstalled: !!this._svc.groupRouter.isModelInstalled() };
  }

  states(choice) {
    if (choice == null) return [this.current()];
    if (choice === ToolRouterSwitch.BOTH) return ToolRouterSwitch.STATES.slice();
    return ToolRouterSwitch.STATES.includes(choice) ? [choice] : null;
  }

  async set(state, note) {
    const wanted = state === 'on';
    if (this._svc.groupRouter.isEnabled() !== wanted) {
      if (this._previous === null) this._previous = this.current();
      await this._updater.update({ groupRouter: wanted });
    }
    return wanted ? this._ensureReady(note) : null;
  }

  async restore() {
    const previous = this._previous;
    this._previous = null;
    if (previous && previous !== this.current()) await this._updater.update({ groupRouter: previous === 'on' });
  }

  async _ensureReady(note) {
    const router = this._svc.groupRouter;
    if (router.isReady()) return null;
    note('starting');
    await router.apply();
    await this._waitWhileStarting(router);
    if (router.isReady()) {
      note('started');
      return null;
    }
    note('failed');
    const status = router.getStatus();
    return `The tool router did not start: ${status.error || status.state}`;
  }

  async _waitWhileStarting(router) {
    const polls = Math.ceil(ToolRouterSwitch.START_WAIT_MS / ToolRouterSwitch.POLL_MS);
    for (let poll = 0; poll < polls && router.getStatus().state === 'starting'; poll += 1) {
      await this._sleep(ToolRouterSwitch.POLL_MS);
    }
  }
}

module.exports = ToolRouterSwitch;
