const AssistantEventBus = require('./events/AssistantEventBus');
const AssistantSettingsRepository = require('./AssistantSettingsRepository');
const AssistantServices = require('./AssistantServices');
const AssistantDoor = require('./AssistantDoor');
const FlowSteps = require('./FlowSteps');
const ItemFlow = require('./ItemFlow');
const AnswerFlow = require('./AnswerFlow');
const FocusFlow = require('./FocusFlow');
const HubChangeFlow = require('./HubChangeFlow');
const SignalIntake = require('./signals/SignalIntake');

class AssistantRuntime {
  static EVENT_PREFIX = 'assistant.';
  static OFF_FOR_REPORTS = 'The Hub assistant is off, so it takes no reports.';
  static SETTINGS_SAVED = 'SettingsSaved';

  constructor({ db, hub, announce, now = () => new Date(), relayGates = null, seams = {}, log = null }) {
    this._db = db;
    this._hub = hub;
    this._announce = announce;
    this._now = now;
    this._relayGates = relayGates;
    this._log = log || ((line) => console.error(`personal-hub assistant: ${line}`));
    this._seams = { ...seams, log: this._log };
    this._settings = new AssistantSettingsRepository(db);
    this._steps = new FlowSteps({ log: this._log });
    this._running = null;
    this.door = new AssistantDoor({ services: () => this.services(), settings: this._settings, settingsSaved: () => this.settingsSaved() });
  }

  isOn() {
    return !!this._running;
  }

  services() {
    return this._running ? this._running.services : null;
  }

  start() {
    if (this._running || !this._settings.load().enabled) return this.isOn();
    try {
      return this._build();
    } catch (error) {
      this._log(`could not start: ${(error && error.message) || String(error)}`);
      this.stop();
      return false;
    }
  }

  _build() {
    const bus = new AssistantEventBus({ onError: (error, { name }) => this._log(`a ${name} listener failed: ${(error && error.message) || String(error)}`) });
    const services = AssistantServices.build({ db: this._db, bus, now: this._now, hub: this._hub, seams: this._seams });
    const running = { bus, services, detachers: [], settings: this._settings.load() };
    this._running = running;
    this._attach(running);
    this._startWork(running);
    return true;
  }

  stop() {
    const running = this._running;
    if (!running) return;
    this._running = null;
    const { PulseService: pulse, CheckScheduler: checks } = running.services;
    this._steps.run('stop the pulse', () => pulse.stop());
    this._steps.run('stop the checks', () => checks.stop());
    for (const detach of running.detachers.splice(0).reverse()) this._steps.run('detach a listener', () => detach());
  }

  settingsSaved() {
    const settings = this._settings.load();
    const result = this._follow(settings);
    this._relay(AssistantRuntime.SETTINGS_SAVED, { enabled: !!settings.enabled });
    return result;
  }

  _follow(settings) {
    if (!settings.enabled) return this.stop();
    if (!this._running) return this.start();
    const before = this._running.settings;
    this._running.settings = settings;
    if (JSON.stringify(before.investigators) !== JSON.stringify(settings.investigators)) {
      this.stop();
      return this.start();
    }
    if (JSON.stringify(before.checks) !== JSON.stringify(settings.checks)) this._loadChecks(this._running.services);
    return true;
  }

  fromNotification(arrival) {
    const services = this.services();
    if (!services) return null;
    return this._steps.run('take a notification in', () => services.ItemIntake.fromNotification(arrival));
  }

  hubChanged(type, payload) {
    if (this._running) this._running.hubChanges.handle(type, payload);
  }

  signalIntake() {
    return {
      report: (args) => {
        const services = this.services();
        if (services) return services.SignalIntake.report(args);
        const error = new Error(AssistantRuntime.OFF_FOR_REPORTS);
        error.code = SignalIntake.UNREGISTERED;
        throw error;
      },
    };
  }

  idle() {
    return this._steps.idle();
  }


  _attach(running) {
    const { bus, services } = running;
    const keep = (detach) => running.detachers.push(detach);
    keep(services.AssistantContextKeeper.attach());
    keep(services.WorkLogService.attach());
    keep(bus.subscribeAll((payload, name) => this._relay(name, payload)));
    const world = { services, bus, steps: this._steps };
    keep(new ItemFlow(world).attach());
    keep(new AnswerFlow(world).attach());
    running.focusFlow = new FocusFlow({ ...world, setFocusTask: this._hub.setFocusTask || null });
    keep(running.focusFlow.attach());
    running.hubChanges = new HubChangeFlow({ services, steps: this._steps, board: this._hub.board });
    if (this._relayGates) keep(this._relayGates.register((fields) => services.DevicePush.mayRelayRaw(fields)));
  }

  _relay(name, payload) {
    try { this._announce(`${AssistantRuntime.EVENT_PREFIX}${name}`, payload); } catch (_) {}
  }

  _startWork(running) {
    const { services } = running;
    this._steps.run('infer unset priorities', () => services.ContactPriorityService.inferUnset());
    this._loadChecks(services);
    this._steps.run('start the checks', () => services.CheckScheduler.start());
    this._steps.run('read the board into the context', () => services.AssistantContextKeeper.refresh());
    this._steps.run('read held items at their source', () => services.HeldSourceCatchUp.run());
    const firstTick = this._steps.run('start the pulse', () => services.PulseService.start());
    this._steps.run('offer the next task at launch', () => Promise.resolve(firstTick).then(() => (this._running === running ? running.focusFlow.coldStart() : null)));
  }

  _loadChecks(services) {
    const loaded = this._steps.run('load the checks', () => services.CheckScheduler.load(this._settings.load().checks));
    for (const problem of (loaded && loaded.problems) || []) this._log(`skipped the check ${problem.id || ''}: ${problem.reason || problem}`);
  }
}

module.exports = AssistantRuntime;
