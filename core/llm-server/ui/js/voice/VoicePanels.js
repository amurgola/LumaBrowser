import VoicePopover from './VoicePopover.js';
import VoiceRadioRow from './VoiceRadioRow.js';
import MicProbe from './MicProbe.js';
import MicPicker from './MicPicker.js';
import SttChoice from './SttChoice.js';
import VoiceQualityChoice from './VoiceQualityChoice.js';
import VoiceSetupRows from './VoiceSetupRows.js';

export default class VoicePanels {
  static TITLE = '<div class="cm-voice-pop-title" res="popTitle"></div><div class="cm-voice-pop-body" res="popBody"></div>';
  static NOTE = '<div class="cm-voice-pop-note" res="note"></div>';

  static SETUP = VoicePanels.TITLE
    + '<div class="cm-voice-rows">'
    + '<ul class="cm-voice-list" res-display="setupListed" res="setupItems" res-use="voiceSetupItem" res-container></ul>'
    + '<button class="cm-voice-install" type="button" res="installLabel" res-display="installShown" '
    + 'res-attr="{ disabled: installBusy }" res-onclick="res.install"></button></div>'
    + VoicePanels.NOTE;

  static MIC = VoicePanels.TITLE
    + VoicePanels._choices('cm-voice-mics', 'micRows')
    + '<div class="cm-voice-meter"><div class="cm-voice-meter-fill"></div></div>'
    + VoicePanels._choices('cm-voice-stt', 'sttRows')
    + VoicePanels._choices('cm-voice-quality', 'voiceRows')
    + '<button class="cm-voice-install" type="button" res-onclick="res.start">Start voice conversation</button>'
    + '<button class="cm-voice-install cm-voice-privacy" type="button" res-display="privacyShown" res-onclick="res.openPrivacy">'
    + 'Open microphone privacy settings</button>'
    + VoicePanels.NOTE;

  static TEMPLATES = {
    voiceRow: VoiceRadioRow.TEMPLATE,
    'voiceRow:sec': VoiceRadioRow.HEADING,
    voiceSetupItem: '<li res-prop="label"></li>',
  };

  constructor(api, { probe = new MicProbe() } = {}) {
    this._api = api;
    this._probe = probe;
    this._popover = new VoicePopover({ onClose: () => this._probe.stop() });
    this._pickers = {};
  }

  get isOpen() {
    return this._popover.isOpen;
  }

  close() {
    this._popover.close();
  }

  openNote(anchor, title, text) {
    return this._popover.openNote(anchor, title, text);
  }

  openSetup(anchor, views, purpose) {
    const rows = new VoiceSetupRows(this._api);
    const pop = this._open(anchor, VoicePanels.SETUP, {
      ...VoicePanels._intro(purpose === 'read', this._api.voice.remote === true ? 'on the host computer' : 'on this computer'),
      setupListed: false, setupItems: [], installShown: false, installLabel: '', installBusy: false, note: '',
    }, { install: () => rows.install() });
    if (!pop) return null;
    rows.render(this._popover.view, views, purpose);
    return pop;
  }

  openMic(anchor, initialErr, onStart) {
    const pop = this._open(anchor, VoicePanels.MIC, {
      popTitle: 'Voice conversation', popBody: 'Pick a microphone: the bar below shows what it hears.',
      micRows: [], sttRows: [], voiceRows: [], privacyShown: false, note: '',
    }, {
      start: () => onStart(),
      openPrivacy: () => this._api.voice.openMicPrivacySettings(),
    });
    if (!pop) return null;
    const view = this._popover.view;
    const mics = new MicPicker(this._api, this._probe);
    const stt = new SttChoice(this._api);
    const voices = new VoiceQualityChoice(this._api);
    this._pickers = { [MicPicker.GROUP]: mics, [SttChoice.GROUP]: stt, [VoiceQualityChoice.GROUP]: voices };
    mics.render(view, pop, initialErr);
    stt.render(view);
    voices.render(view);
    return pop;
  }

  _open(anchor, markup, state, handlers) {
    return this._popover.open(anchor, {
      markup,
      templates: VoicePanels.TEMPLATES,
      state,
      handlers: { ...handlers, pickRadio: (row) => { const picker = this._pickers[row.group]; if (picker) picker.pick(row); } },
    });
  }

  static _choices(className, variable) {
    return `<div class="${className}" res="${variable}" res-use="voiceRow" res-use-by="kind" res-container></div>`;
  }

  static _intro(read, where) {
    return read
      ? { popTitle: 'Set up read aloud', popBody: 'Reading replies aloud needs a small speech engine and a voice. Everything runs ' + where + '.' }
      : { popTitle: 'Set up voice conversation', popBody: 'Talking with the model needs two small engines. Everything runs ' + where + '.' };
  }
}
