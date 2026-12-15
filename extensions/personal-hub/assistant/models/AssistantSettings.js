const AssistantRecord = require('./AssistantRecord');
const WorkHours = require('./WorkHours');
const WorkDay = require('./WorkDay');
const DeviceDeliveryMode = require('./DeviceDeliveryMode');

class AssistantSettings extends AssistantRecord {
  static ASSISTANT_NAME = 'LumaBrowser assistant';
  static DISCLOSURE_LINE = 'This is {assistantName}, an AI assistant for {userName}. They are on another task right now.';
  static HOLD_MESSAGE = 'Could you send more detail about what you need? It will be passed on as soon as they are done.';
  static DEFAULT_USER_NAME = 'the person you wrote to';
  static HANDOFF_LINE = 'Could you look at this and tell me when it is done? {task}';
  static KNOWN_ISSUE_LINE = 'This problem has already been reported, so it is known.';
  static DIGEST_TIMES = ['08:00', '12:00', '17:00'];
  static DEBRIEF_CAP = 3;
  static SOUNDS = { BreakIn: 'break-in', Ruling: 'ruling', Interval: 'interval' };

  static FIELDS = {
    enabled: AssistantRecord.flag(false),
    assistantName: AssistantRecord.text(AssistantSettings.ASSISTANT_NAME),
    userName: AssistantRecord.text(''),
    disclosureLine: AssistantRecord.text(AssistantSettings.DISCLOSURE_LINE),
    holdMessage: AssistantRecord.text(AssistantSettings.HOLD_MESSAGE),
    debriefCap: AssistantRecord.number(AssistantSettings.DEBRIEF_CAP),
    digestTimes: AssistantRecord.listOf(),
    workHours: AssistantRecord.record(WorkHours, { required: true }),
    sounds: AssistantRecord.object(),
    muted: AssistantRecord.flag(false),
    workMinutes: AssistantRecord.number(25),
    breakMinutes: AssistantRecord.number(5),
    deviceDelivery: AssistantRecord.oneOf(DeviceDeliveryMode, DeviceDeliveryMode.DELIVER_ALL),
    repliesEnabled: AssistantRecord.flag(false),
    checks: AssistantRecord.listOf(),
    investigators: AssistantRecord.listOf(),
    handoffLine: AssistantRecord.text(AssistantSettings.HANDOFF_LINE),
    knownIssueLine: AssistantRecord.text(AssistantSettings.KNOWN_ISSUE_LINE),
  };

  constructor(values = {}) {
    super(AssistantSettings._withDefaults(values));
    if (!Number.isInteger(this.debriefCap) || this.debriefCap < 1) throw new Error('AssistantSettings.debriefCap must be a whole number of at least 1');
    this.digestTimes.forEach((time) => WorkDay.requireClockTime(time, 'AssistantSettings.digestTimes'));
    if (!(this.workMinutes > 0) || !(this.breakMinutes > 0)) throw new Error('AssistantSettings interval minutes must be above 0');
  }

  disclosure() {
    return this._fill(this.disclosureLine);
  }

  holdLine() {
    return this._fill(this.holdMessage);
  }

  hold() {
    return `${this.disclosure()} ${this.holdLine()}`.trim();
  }

  handoff(taskTitle) {
    return this._fill(this.handoffLine).replace(/\{task\}/g, String(taskTitle || '').trim()).trim();
  }

  knownIssue() {
    return this._fill(this.knownIssueLine).trim();
  }

  soundFor(cue) {
    if (this.muted) return '';
    return Object.prototype.hasOwnProperty.call(this.sounds, cue) ? String(this.sounds[cue] || '') : '';
  }

  _fill(text) {
    return String(text)
      .replace(/\{assistantName\}/g, this.assistantName)
      .replace(/\{userName\}/g, this.userName || AssistantSettings.DEFAULT_USER_NAME);
  }

  static _withDefaults(values) {
    const source = values || {};
    return {
      ...source,
      digestTimes: source.digestTimes === undefined ? AssistantSettings.DIGEST_TIMES : source.digestTimes,
      workHours: source.workHours || {},
      sounds: { ...AssistantSettings.SOUNDS, ...(source.sounds || {}) },
    };
  }
}

module.exports = AssistantSettings;
