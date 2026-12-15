import WizardPanes from '../../../../llm-server/ui/js/wizard/WizardPanes.js';
import WorkflowPresets from '../WorkflowPresets.js';
import WizardStepView from './WizardStepView.js';

export default class WorkflowStep extends WizardStepView {
  static ID = 'workflow';

  static DESC = 'Each preset toggles a specific set of built-in extensions. You can fine-tune the selection afterwards, '
    + 'and change any of this from <em>Settings → Extensions</em>.';

  render() {
    this._show({
      title: 'What do you want to use LumaBrowser for?',
      desc: WorkflowStep.DESC,
      cards: WorkflowPresets.visible().map((preset) => this._card(preset)),
    });
  }

  _card(preset) {
    const count = preset.custom ? 0 : preset.enabled.length;
    return WizardPanes.choice(preset.id, preset.title, preset.desc, () => this._pick(preset.id), {
      selected: this._state.workflow === preset.id,
      badge: preset.badge,
      extra: preset.custom ? '' : `${count} extension${count === 1 ? '' : 's'} enabled`,
    });
  }

  _pick(id) {
    this._w.applyWorkflow(id);
    this._w.rebuildSteps();
    this._w.render();
  }
}
