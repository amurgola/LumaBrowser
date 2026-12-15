import MicPreference from './MicPreference.js';
import MicFailure from './MicFailure.js';
import VoiceRadioRow from './VoiceRadioRow.js';
import VoicePanelWrite from './VoicePanelWrite.js';

export default class MicPicker {
  static GROUP = 'cm-voice-mic-sel';
  static VIRTUAL_IDS = ['default', 'communications'];

  constructor(api, probe) {
    this._api = api;
    this._probe = probe;
    this._view = null;
    this._getFill = () => null;
  }

  async render(view, pop, initialErr) {
    this._view = view;
    this._getFill = () => (pop.isConnected ? pop.querySelector('.cm-voice-meter-fill') : null);
    if (initialErr) await this._explain(initialErr);
    let selected;
    try {
      await this._probe.start(undefined, this._getFill);
      selected = MicPreference.savedId();
    } catch (err) {
      await this._explain(err);
      return;
    }
    const mics = await MicPicker._inputs();
    if (selected && !mics.some((d) => d.deviceId === selected)) { selected = ''; MicPreference.save(''); }
    VoicePanelWrite.to(this._view, { micRows: MicPicker._rows(mics, selected) });
  }

  async pick(row) {
    VoiceRadioRow.choose(this._view.state.micRows, row);
    MicPreference.save(row.key);
    VoicePanelWrite.to(this._view, { note: '' });
    try { await this._probe.start(row.key, this._getFill); } catch (err) { await this._explain(err); }
  }

  static async _inputs() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter((d) => d.kind === 'audioinput' && !MicPicker.VIRTUAL_IDS.includes(d.deviceId));
    } catch (_) {
      return [];
    }
  }

  static _rows(mics, selected) {
    let unnamed = 0;
    const row = (text, id) => VoiceRadioRow.row({ key: id, group: MicPicker.GROUP, text, checked: selected === id });
    return [row('System default', ''), ...mics.map((d) => row(d.label || ('Microphone ' + (++unnamed)), d.deviceId))];
  }

  async _explain(err) {
    this._probe.stop();
    const { message, privacy } = await MicFailure.explain(this._api, err);
    const view = this._view;
    VoicePanelWrite.to(view, { note: message, privacyShown: privacy || (view.isMounted && view.state.privacyShown) });
  }
}
