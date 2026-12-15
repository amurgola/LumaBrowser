import SoundPlayer from '../focus/SoundPlayer.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class AssistantSection extends HubSection {
  static HOST_ID = 'asSection';
  static WEEKDAYS = [[1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday'], [0, 'Sunday']];
  static DEFAULT_START = '08:00';
  static DEFAULT_END = '17:00';
  static NEW_TIME = '12:00';
  static CUES = [
    ['BreakIn', 'Something breaks in', 'Plays when a problem is allowed to interrupt you.'],
    ['Ruling', 'A question that needs you', 'Plays when the assistant cannot go on without your answer.'],
    ['Interval', 'A work or break interval ends', 'A softer cue between the parts of a session.'],
  ];
  static VOICES = [['break-in', 'Rising pair'], ['ruling', 'Falling chime'], ['interval', 'Soft bell'], ['', 'No sound']];
  static DELIVERY = [
    ['DeliverAll', 'Deliver everything', 'Your devices keep receiving every notification, as they do today, and also get the digests and break-ins.'],
    ['HubDecides', 'Let the Hub decide', 'Your devices receive only the digests at their times and the break-ins. Other notifications stay in the Hub.'],
  ];
  static DEVICES_UNREAD = 'The paired devices could not be read. Open this page again once Network Sharing is running.';
  static DEVICES_NONE = 'No device is paired yet. Pair the phone app with Network Sharing to get digests and break-ins on it.';

  static MARKUP = `<div res-oninput="res.edited" res-onchange="res.edited">
    <h4 class="luma-section-label">Assistant</h4>
    <div class="luma-field-help">The assistant decides what may interrupt you, holds the rest for the end of your session or for a quiet digest, and brings parked work back when you asked for it.</div>
    <div class="ext-form-row-inline ext-mt-8">
      <label class="luma-check"><input type="checkbox" id="ext-hub-asEnabled" res="enabled"> Turn the assistant on</label>
    </div>
    <div id="ext-hub-asRepliesSlot">
      <label class="luma-check ext-mt-8"><input type="checkbox" id="ext-hub-asReplies" res="repliesEnabled"> Let the assistant write to people for you</label>
      <div class="luma-field-help">Off by default. Even when on, it writes only to people you have told about it and set a reply choice for.</div>
    </div>

    <div class="luma-field-label ext-mt-12">Name and disclosure</div>
    <div class="ext-form-grid">
      <div><label class="luma-field-label" for="ext-hub-asName">Assistant name</label>
        <input type="text" class="luma-field-input" id="ext-hub-asName" maxlength="60" res="assistantName"></div>
      <div><label class="luma-field-label" for="ext-hub-asUser">Your name, as the assistant says it</label>
        <input type="text" class="luma-field-input" id="ext-hub-asUser" maxlength="60" res="userName"></div>
      <div class="ext-form-grid-full"><label class="luma-field-label" for="ext-hub-asDisclosure">The line every reply opens with</label>
        <textarea class="luma-field-input luma-field-textarea" id="ext-hub-asDisclosure" rows="2" res="disclosureLine"></textarea>
        <div class="luma-field-help">{assistantName} and {userName} are filled in. Pick a name that makes it plain this is an AI, never one that could pass for you.</div></div>
    </div>

    <div class="luma-field-label ext-mt-12">Work hours</div>
    <div class="luma-field-help">Inside these hours, after them and the weekend are read differently: a partial problem waits for a digest after hours.</div>
    <div class="ext-mt-8" id="ext-hub-asDays" res="days" res-use="asDay" res-container></div>
    <div class="ext-form-row-inline ext-mt-8">
      <label class="luma-field-label" for="ext-hub-asZone" style="margin:0;align-self:center">Time zone</label>
      <input type="text" class="luma-field-input" id="ext-hub-asZone" list="ext-hub-asZones" placeholder="This computer's time zone" style="max-width:260px" res="zone">
      <datalist id="ext-hub-asZones" res="zones" res-use="asZoneOption" res-container></datalist>
    </div>

    <div class="luma-field-label ext-mt-12">Digest times</div>
    <div class="luma-field-help">A quiet summary is written at each of these times when something is waiting. Nothing reaches you between the last one and the first one the next morning, except a break-in.</div>
    <div class="ext-mt-8" id="ext-hub-asTimes" res="times" res-use="asTime" res-empty="asNoTimes" res-container></div>
    ${HubSettingsTemplates.button('Add a time', 'addTime', { id: 'ext-hub-asAddTime', cls: 'ext-mt-8' })}

    <div class="luma-field-label ext-mt-12">After a session</div>
    <div class="ext-form-row-inline">
      <label class="luma-field-help" for="ext-hub-asCap" style="margin:0;align-self:center">Held items to go through, at most</label>
      <input type="number" class="luma-field-input" id="ext-hub-asCap" min="1" max="10" step="1" style="max-width:80px" res="debriefCap">
    </div>

    <div class="luma-field-label ext-mt-12">Sounds</div>
    <div id="ext-hub-asSounds" res="sounds" res-use="asSound" res-container></div>
    <label class="luma-check ext-mt-8"><input type="checkbox" id="ext-hub-asMuted" res="muted"> Mute every sound</label>

    <div class="luma-field-label ext-mt-12">Devices</div>
    <div class="luma-field-help">Paired phones and tablets that get the digests and the break-ins.</div>
    <div class="ext-mt-8" id="ext-hub-asDevices" res="devices" res-use="asDevice" res-empty="asNoDevices" res-container></div>
    <div class="luma-field-label ext-mt-12">What reaches your devices</div>
    <div id="ext-hub-asDelivery" role="radiogroup" aria-label="What reaches your devices" res="delivery" res-use="asDelivery" res-container></div>

    <div class="luma-form-actions ext-form-buttons--start ext-mt-12">
      ${HubSettingsTemplates.button('Save assistant settings', 'save', { id: 'ext-hub-asSave', small: false, attrs: 'disabled: saving' })}
      <span class="luma-field-help" id="ext-hub-asSaved" role="status" style="margin:0;align-self:center" res="saved"></span>
    </div>
    <div class="luma-form-err ext-mt-8" id="ext-hub-asError" role="alert" res="error"></div>
  </div>`;

  static DAY = '<div class="ext-form-row-inline ext-mb-8" res-attr="{ \'data-day\': item.day }">'
    + '<label class="luma-check" style="min-width:130px"><input type="checkbox" data-field="works" res-prop="works"> <span res-prop="name"></span></label>'
    + '<input type="time" class="luma-field-input" data-field="start" style="max-width:120px" res-prop="start" res-attr="{ \'aria-label\': item.name + \' start\', disabled: !item.works }">'
    + '<span class="luma-field-help" style="margin:0;align-self:center">to</span>'
    + '<input type="time" class="luma-field-input" data-field="end" style="max-width:120px" res-prop="end" res-attr="{ \'aria-label\': item.name + \' end\', disabled: !item.works }">'
    + '</div>';

  static ZONE_OPTION = '<option res-attr="{ value: item.value }"></option>';

  static TIME = '<div class="ext-form-row-inline ext-mb-8" data-time-row>'
    + '<input type="time" class="luma-field-input" data-field="time" aria-label="Digest time" style="max-width:120px" res-prop="time">'
    + HubSettingsTemplates.button('Remove', 'removeTime', { action: 'remove', tone: 'ghost' })
    + '</div>';

  static SOUND = '<div class="ext-form-row-inline ext-mt-8" res-attr="{ \'data-cue\': item.cue }">'
    + '<div style="flex:1;min-width:0"><div res-prop="label"></div><div class="luma-field-help" style="margin:0" res-prop="help"></div></div>'
    + '<select class="luma-field-input luma-field-select" data-field="sound" style="max-width:170px" res-prop="sound" res-options="voices" '
    + 'res-attr="{ \'aria-label\': \'Sound for: \' + item.label }"></select>'
    + HubSettingsTemplates.button('Play', 'hear', { action: 'hear', attrs: 'disabled: !item.sound' })
    + '</div>';

  static DEVICE = '<div class="ext-form-row-inline ext-mb-8" res-attr="{ \'data-device\': item.index }">'
    + '<div style="flex:1;min-width:0"><span res-prop="label"></span> <span class="luma-field-help" style="margin:0" res-prop="pairedNote"></span></div>'
    + '<label class="luma-check"><input type="checkbox" data-field="digests" res-prop="receivesDigests"> Digests</label>'
    + '<label class="luma-check"><input type="checkbox" data-field="interrupts" res-prop="receivesInterrupts"> Break-ins</label>'
    + '</div>';

  static DELIVERY_OPTION = '<label class="luma-check ext-mt-8" style="align-items:flex-start">'
    + '<input type="radio" name="ext-hub-asDeliveryMode" style="margin-top:3px" res-onchange="res.pickDelivery" res-attr="{ value: item.value, checked: item.checked }">'
    + '<span><span res-prop="label"></span><span class="luma-field-help" style="display:block;margin:0" res-prop="help"></span></span>'
    + '</label>';

  static TEMPLATES = {
    asDay: AssistantSection.DAY,
    asZoneOption: AssistantSection.ZONE_OPTION,
    asTime: AssistantSection.TIME,
    asNoTimes: '<div class="luma-empty luma-empty--plain" data-empty>No digest times. Add one to get quiet summaries.</div>',
    asSound: AssistantSection.SOUND,
    asDevice: AssistantSection.DEVICE,
    asNoDevices: '<div class="luma-empty luma-empty--plain" res="devicesEmpty"></div>',
    asDelivery: AssistantSection.DELIVERY_OPTION,
  };

  constructor(tab, { player = new SoundPlayer(), onSaved = () => {} } = {}) {
    super(tab);
    this._player = player;
    this._onSaved = onSaved;
    this._settings = null;
    this._times = 0;
  }

  html() {
    return HubSettingsTemplates.host(AssistantSection.HOST_ID);
  }

  bind(container) {
    super.bind(container);
    this._mountView(AssistantSection.HOST_ID, {
      markup: AssistantSection.MARKUP,
      templates: AssistantSection.TEMPLATES,
      state: {
        enabled: false, repliesEnabled: false, assistantName: '', userName: '', disclosureLine: '', zone: '', zones: [], days: [],
        times: [], debriefCap: 3, sounds: [], muted: false, devices: [], devicesEmpty: '', delivery: [], saving: false, saved: '', error: '',
      },
      handlers: {
        edited: () => { this._view.state.saved = ''; },
        addTime: () => this._addTime(),
        removeTime: (time) => this._view.state.times.splice(this._view.state.times.indexOf(time), 1),
        hear: (sound) => this._player.play(sound.sound),
        pickDelivery: (picked) => { for (const option of this._view.state.delivery) option.checked = option === picked; },
        save: () => this._save(),
      },
    });
  }

  async load() {
    if (!this._view) return;
    this._settings = await this._assistant('AssistantSettingsRepository.load');
    const devices = await this._assistant('DevicePush.listDevices').catch(() => null);
    this._view.set(this._shown(this._settings || {}, devices));
    this._view.flush();
  }

  isOn() {
    return !!(this._settings && this._settings.enabled);
  }

  showProblem(message) {
    this._showOutcome('', message);
  }

  static problemWith(settings) {
    const names = new Map(AssistantSection.WEEKDAYS);
    if (!settings.assistantName) return 'Give the assistant a name.';
    if (!Number.isInteger(settings.debriefCap) || settings.debriefCap < 1) return 'Show at least one held item after a session.';
    for (const day of settings.workHours.days) {
      if (!day.start || !day.end) return `Set both times for ${names.get(day.day)}.`;
      if (day.end <= day.start) return `On ${names.get(day.day)} work must end after it starts.`;
    }
    if (settings.workHours.timeZone && !AssistantSection._knownZone(settings.workHours.timeZone)) return `${settings.workHours.timeZone} is not a time zone this computer knows.`;
    return '';
  }


  _shown(settings, devices) {
    const workDays = (settings.workHours && settings.workHours.days) || [];
    const sounds = settings.sounds || {};
    const delivery = settings.deviceDelivery || 'DeliverAll';
    return {
      enabled: !!settings.enabled,
      repliesEnabled: !!settings.repliesEnabled,
      assistantName: settings.assistantName || '',
      userName: settings.userName || '',
      disclosureLine: settings.disclosureLine || '',
      debriefCap: settings.debriefCap || 3,
      muted: !!settings.muted,
      zone: (settings.workHours && settings.workHours.timeZone) || '',
      zones: AssistantSection._zones().map((zone) => ({ key: zone, value: zone })),
      days: AssistantSection.WEEKDAYS.map(([day, name]) => AssistantSection._dayRow(day, name, workDays.find((entry) => entry.day === day))),
      times: (settings.digestTimes || []).map((time) => this._timeRow(time)),
      sounds: AssistantSection.CUES.map(([cue, label, help]) => ({
        key: cue, cue, label, help, sound: Object.prototype.hasOwnProperty.call(sounds, cue) ? String(sounds[cue] || '') : '',
        voices: AssistantSection.VOICES.map(([value, voice]) => ({ value, label: voice })),
      })),
      devices: (devices || []).map((device, index) => AssistantSection._deviceRow(device, index)),
      devicesEmpty: devices === null ? AssistantSection.DEVICES_UNREAD : AssistantSection.DEVICES_NONE,
      delivery: AssistantSection.DELIVERY.map(([value, label, help]) => ({ key: value, value, label, help, checked: value === delivery })),
    };
  }

  static _dayRow(day, name, workDay) {
    return {
      key: String(day), day, name, works: !!workDay,
      start: workDay ? workDay.start : AssistantSection.DEFAULT_START, end: workDay ? workDay.end : AssistantSection.DEFAULT_END,
    };
  }

  _timeRow(time) {
    this._times += 1;
    return { key: `time-${this._times}`, time };
  }

  static _deviceRow(device, index) {
    return {
      key: device.deviceId || String(index), index, label: device.label || '', pairedNote: device.paired ? '' : '(no longer paired)',
      receivesDigests: !!device.receivesDigests, receivesInterrupts: !!device.receivesInterrupts, device,
    };
  }

  _addTime() {
    this._view.state.times.push(this._timeRow(AssistantSection.NEW_TIME));
    this._view.flush();
    const inputs = this.$$(`#ext-hub-${AssistantSection.HOST_ID} [data-field="time"]`);
    inputs[inputs.length - 1].focus();
  }

  _read() {
    const state = this._view.state;
    const delivery = state.delivery.find((option) => option.checked);
    return {
      ...(this._settings || {}),
      enabled: state.enabled,
      repliesEnabled: state.repliesEnabled,
      assistantName: state.assistantName.trim(),
      userName: state.userName.trim(),
      disclosureLine: state.disclosureLine.trim(),
      debriefCap: Number(state.debriefCap),
      digestTimes: [...new Set(state.times.map((row) => row.time).filter(Boolean))].sort(),
      workHours: { timeZone: state.zone.trim(), days: state.days.filter((row) => row.works).map(({ day, start, end }) => ({ day, start, end })) },
      sounds: Object.fromEntries(state.sounds.map((row) => [row.cue, row.sound])),
      muted: state.muted,
      deviceDelivery: delivery ? delivery.value : 'DeliverAll',
    };
  }

  async _save() {
    const settings = this._read();
    const problem = AssistantSection.problemWith(settings);
    if (problem) {
      this._showOutcome('', problem);
      return;
    }
    this._view.state.saving = true;
    try {
      await this._assistant('AssistantSettingsRepository.save', [settings]);
      await this._saveDevices();
      await this.load();
      this._showOutcome('Saved.', '');
      await this._onSaved();
    } catch (err) {
      this._showOutcome('', (err && err.message) || String(err));
    } finally {
      this._view.state.saving = false;
    }
  }

  async _saveDevices() {
    for (const row of this._view.state.devices) {
      const { device, receivesDigests, receivesInterrupts } = row;
      if (device.registered && device.receivesDigests === receivesDigests && device.receivesInterrupts === receivesInterrupts) continue;
      if (!device.registered && !receivesDigests && !receivesInterrupts) continue;
      await this._assistant('DevicePush.setDevice', [{ deviceId: device.deviceId, label: device.label, receivesDigests, receivesInterrupts }]);
    }
  }

  _showOutcome(saved, error) {
    this._view.set({ saved, error });
    this._view.flush();
  }

  async _assistant(method, args = []) {
    const reply = await this.call('assistant', method, args);
    return reply && typeof reply === 'object' && !Array.isArray(reply) && 'result' in reply ? reply.result : reply;
  }

  static _zones() {
    try {
      return typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [];
    } catch (_) {
      return [];
    }
  }

  static _knownZone(timeZone) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone }).format(0);
      return true;
    } catch (_) {
      return false;
    }
  }
}
