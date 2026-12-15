import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';
import WizardPersonas from '../WizardPersonas.js';
import WizardStepView from './WizardStepView.js';

export default class PersonaStep extends WizardStepView {
  static ID = 'persona';

  static DESC = 'Pick the one closest to you. It only decides how much we ask; everything can be changed later in Settings.';

  render() {
    const picked = this._state.persona;
    this._show({
      title: 'What do you want to do?',
      desc: PersonaStep.DESC,
      cards: WizardPersonas.PERSONAS.map((persona) => WizardPanes.choice(persona.id, persona.title, persona.desc,
        () => this._pick(persona.id), { selected: picked === persona.id })),
    });
  }

  _pick(id) {
    this._w.applyPersona(id);
    this._w.render();
    this._w.goNext();
  }
}
