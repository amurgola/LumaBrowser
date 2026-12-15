import CastFaces from './CastFaces.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import RoleplayTemplates from './RoleplayTemplates.js';

export default class RosterView {
  static MARKUP = '<span class="rp-roster-label">Cast</span>'
    + '<div class="rp-roster-chips" res="chips" res-use="rosterChip" res-container></div>';

  static CHIP = '<div class="rp-roster-chip" res-attr="{ title: title }">' + RoleplayTemplates.face('rp-roster-av', { editable: true })
    + '<span class="rp-roster-name" res-prop="name"></span></div>';

  constructor(onDrawArt, doc = document) {
    this._onDrawArt = onDrawArt;
    this._doc = doc;
    this._host = null;
    this._view = null;
  }

  show(data) {
    const composer = this._doc.querySelector('.cm-composer');
    if (!composer) return;
    const characters = Array.isArray(data && data.characters) ? data.characters : [];
    if (!characters.length) { this.remove(); return; }
    if (!this._host || !this._host.isConnected) this._mount(composer);
    this._view.set({ chips: characters.map((character) => RosterView._chip(character)) }).flush();
  }

  remove() {
    if (this._view) this._view.unmount();
    if (this._host) this._host.remove();
    this._host = null;
    this._view = null;
  }

  static title(character) {
    const bits = [character.name + (character.description ? ': ' + character.description : '')];
    const state = character.state && typeof character.state === 'object' ? character.state : {};
    const bond = state.bondUser || (character.profile && character.profile.bonds && character.profile.bonds.user) || '';
    if (bond) bits.push(bond + ' toward you');
    if (state.intent) bits.push('wants: ' + state.intent);
    if (state.condition) bits.push(state.condition);
    if (state.present === false && state.lastSeen) bits.push('off stage' + (state.lastSeen.note ? ': ' + state.lastSeen.note : ''));
    return bits.join(' | ');
  }

  _mount(composer) {
    this.remove();
    this._doc.querySelectorAll('.rp-roster').forEach((stale) => stale.remove());
    this._host = this._doc.createElement('div');
    this._host.className = 'rp-roster';
    composer.parentNode.insertBefore(this._host, composer);
    this._view = new ResonantView({
      markup: RosterView.MARKUP,
      templates: { rosterChip: RosterView.CHIP },
      state: { chips: [] },
      handlers: { drawArt: (face) => this._onDrawArt(face.charId) },
    }).mount(this._host);
  }

  static _chip(character) {
    const face = CastFaces.face(character, null);
    return Object.assign({ key: face.charId || face.name, title: RosterView.title(character) }, face);
  }
}
