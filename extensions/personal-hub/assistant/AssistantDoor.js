class AssistantDoor {
  static ALLOWED = {
    AssistantSettingsRepository: ['load', 'save'],
    StageService: ['snapshot', 'resolve'],
    FocusSessionService: ['start', 'takeBreak', 'resume', 'end', 'skip', 'advance'],
    WorkLogService: ['byDay'],
    DigestService: ['list'],
    DevicePush: ['listDevices', 'setDevice'],
    RubricService: ['list', 'choices', 'setEnabled', 'setOutcome', 'remove', 'add'],
    ProfileImporter: ['read', 'plan', 'apply'],
    ContactPriorityService: ['get', 'setByUser', 'infer'],
    SourceTagger: ['list', 'tag', 'untag'],
    ReporterRegistry: ['list', 'register', 'revoke'],
    CheckScheduler: ['list', 'kinds', 'entries', 'save', 'remove'],
    SignalIntake: ['lastRejection'],
    TaskSignalsService: ['forTask'],
    Correlator: ['split', 'merge'],
    DelegationService: ['listWaitingOn', 'confirmDone', 'takeOver', 'draftFor', 'delegate', 'handOffPeople', 'setHandOffs'],
    ReplyService: ['personPage', 'savePolicy', 'setRepliesEnabled'],
  };
  static SETUP = [
    'AssistantSettingsRepository.save', 'ReplyService.savePolicy', 'ReplyService.setRepliesEnabled',
    'ReporterRegistry.register', 'ReporterRegistry.revoke', 'CheckScheduler.save', 'CheckScheduler.remove',
    'ProfileImporter.apply', 'SourceTagger.tag', 'SourceTagger.untag', 'DevicePush.setDevice',
  ];
  static SETUP_ONLY = 'This changes how the assistant is set up, so it is done in Settings > Hub > Assistant on the host computer.';
  static WHILE_OFF = ['AssistantSettingsRepository.load', 'AssistantSettingsRepository.save'];
  static SETTINGS_WRITES = ['AssistantSettingsRepository.save', 'ProfileImporter.apply'];
  static OFF = 'The Hub assistant is off.';
  static MAX_ARGS = 8;

  constructor({ services, settings, settingsSaved = () => {} }) {
    this._services = services;
    this._settings = settings;
    this._settingsSaved = settingsSaved;
  }

  static names() {
    return Object.entries(AssistantDoor.ALLOWED).flatMap(([service, methods]) => methods.map((method) => `${service}.${method}`));
  }

  call(name, args = []) {
    return this._serve(name, args, { setup: false });
  }

  setup(name, args = []) {
    return this._serve(name, args, { setup: true });
  }

  async _serve(name, args, { setup }) {
    try {
      const target = this._target(String(name || ''), args, setup);
      const result = await target.service[target.method](...(args || []));
      if (AssistantDoor.SETTINGS_WRITES.includes(name)) await this._settingsSaved();
      return { success: true, result: AssistantDoor._plain(result) };
    } catch (error) {
      return { success: false, error: (error && error.message) || String(error) };
    }
  }

  static unwrap(reply) {
    if (!reply || reply.success === false) throw new Error((reply && reply.error) || 'The assistant did not answer.');
    return reply.result;
  }

  _target(name, args, setup) {
    const [serviceName, method, extra] = name.split('.');
    const methods = Object.prototype.hasOwnProperty.call(AssistantDoor.ALLOWED, serviceName) ? AssistantDoor.ALLOWED[serviceName] : [];
    if (extra !== undefined || !methods.includes(method)) throw new Error(`The assistant does not offer "${name}".`);
    if (!setup && AssistantDoor.SETUP.includes(name)) throw new Error(AssistantDoor.SETUP_ONLY);
    if (args !== undefined && args !== null && !Array.isArray(args)) throw new Error('The arguments must be a list.');
    if ((args || []).length > AssistantDoor.MAX_ARGS) throw new Error(`At most ${AssistantDoor.MAX_ARGS} arguments.`);
    const running = this._services();
    if (running) return { service: running[serviceName], method };
    if (AssistantDoor.WHILE_OFF.includes(name)) return { service: this._settings, method };
    throw new Error(AssistantDoor.OFF);
  }

  static _plain(value) {
    if (value === undefined || value === null) return null;
    return JSON.parse(JSON.stringify(value));
  }
}

module.exports = AssistantDoor;
