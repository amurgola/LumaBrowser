import LabSettings from './LabSettings.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class LabConsoleView {
  static PROFILE_TEXT = {
    fast: { title: 'Fast', desc: '4-step edits · proven figure grid · no relight' },
    balanced: { title: 'Balanced', desc: '6-step identity edits · proven figure grid · no relight' },
    quality: { title: 'Quality', desc: 'fine detail · 8-step edits · AI relighting' },
  };

  static MARKUP = '<div class="rpl-console-head"><div><div class="rpl-console-title">Production image configuration</div>'
    + '<div class="rpl-console-copy">Profile changes reset the dimension matrix to its production defaults. Orange fields are manual overrides.</div></div>'
    + '<span class="rpl-chip" res="modelsText"></span></div>'
    + '<div class="rpl-profile-rail" res="profiles" res-use="labProfile" res-container></div>'
    + '<div class="rpl-recipe" res="recipe" res-use="labChip" res-container></div>'
    + '<div class="rpl-switches">'
    + '<div class="rpl-switch-list" res="switches" res-use="labSwitch" res-container></div>'
    + '<label class="rpl-switch">Relighting <select res="harmonizeMode" res-onchange="res.chooseHarmonizeMode">'
    + '<option value="auto">Auto by profile</option><option value="on">Always on</option><option value="off">Always off</option></select></label>'
    + '<label class="rpl-switch">Relight strength <input type="number" min="0" max="1" step="0.05" res="harmonizeStrength" '
    + 'res-onchange="res.setStrength" res-attr="{ disabled: !harmonizes }"></label>'
    + '</div>';

  static PROFILE = '<button type="button" class="rpl-profile" res-onclick="res.chooseProfile" '
    + 'res-style="active ? \'active\' : \'\'" res-attr="{ title: hint }"><strong res-prop="title"></strong><span res-prop="desc"></span></button>';

  static CHIP = '<span class="rpl-chip" res-prop="text"></span>';

  static SWITCH = '<label class="rpl-switch"><input type="checkbox" res-prop="on" res-onchange="res.toggle"><span res-prop="label"></span></label>';

  constructor(settings, onProfileChange) {
    this._settings = settings;
    this._onProfileChange = onProfileChange;
    this._view = new ResonantView({
      markup: LabConsoleView.MARKUP,
      templates: { labProfile: LabConsoleView.PROFILE, labChip: LabConsoleView.CHIP, labSwitch: LabConsoleView.SWITCH },
      state: LabConsoleView._state(settings),
      handlers: {
        chooseProfile: (profile) => this._chooseProfile(profile),
        toggle: (runSwitch) => { this._settings[runSwitch.key] = runSwitch.on; },
        chooseHarmonizeMode: () => this._chooseHarmonizeMode(),
        setStrength: () => this._setStrength(),
      },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this;
  }

  refresh() {
    this._view.set(LabConsoleView._state(this._settings));
    return this;
  }

  settled() {
    return this._view.settled();
  }

  _chooseProfile(profile) {
    this._settings.chooseProfile(profile.key);
    this.refresh();
    if (this._onProfileChange) this._onProfileChange();
  }

  _chooseHarmonizeMode() {
    this._settings.chooseHarmonizeMode(this._view.state.harmonizeMode);
    this.refresh();
  }

  _setStrength() {
    this._settings.setHarmonizeStrength(this._view.state.harmonizeStrength);
    this.refresh();
  }

  static _state(settings) {
    const scenario = settings.scenario || {};
    return {
      modelsText: (scenario.baseModel || 'default base') + ' → ' + (scenario.editModel || 'default edit'),
      profiles: LabSettings.PROFILE_IDS.map((id) => LabConsoleView._profileRow(id, settings)),
      recipe: LabConsoleView._recipe(settings),
      switches: LabSettings.SWITCHES.map((runSwitch) => ({ key: runSwitch.key, label: runSwitch.label, on: !!settings[runSwitch.key] })),
      harmonizeMode: settings.harmonizeMode,
      harmonizeStrength: settings.harmonizeStrength,
      harmonizes: settings.harmonizes(),
    };
  }

  static _profileRow(id, settings) {
    const text = LabConsoleView.PROFILE_TEXT[id];
    return { key: id, title: text.title, desc: text.desc, hint: 'Use the ' + text.title + ' production profile', active: settings.imageProfile === id };
  }

  static _recipe(settings) {
    const profile = settings.selectedProfile();
    return [
      ['edit', `edit ${profile.editSteps} steps`],
      ['figure', `figure ${profile.figureSteps} steps`],
      ['outfit', `outfit ${profile.outfitSteps} steps`],
      ['emotion', `emotion ${profile.emotionSteps} steps`],
      ['relight', settings.harmonizes() ? `relight on · ${settings.harmonizeStrength}` : 'relight off'],
      ['audits', `${profile.auditLimit} audit${profile.auditLimit === 1 ? '' : 's'}/turn`],
    ].map(([key, text]) => ({ key, text }));
  }
}
