export default class WizardStepView {
  static ID = '';

  constructor(wizard) {
    this._w = wizard;
  }

  enter() {
    this.render();
  }

  render() {
    throw new Error(`${this.constructor.name} must implement render()`);
  }

  livePane(key) {
    const panel = this._livePanel();
    const pane = panel && panel.pane[0];
    return pane && (!key || pane.key === key) ? pane : null;
  }

  get _state() {
    return this._w.state;
  }

  _show({ title = '', desc = '', cards = [], sections = [], pane = null }) {
    return this._w.frame.showPanel({ key: this.constructor.ID, title, desc, cards, sections, pane: pane ? [pane] : [] });
  }

  _livePanel() {
    return this._w.frame.livePanel(this.constructor.ID);
  }

  liveSection(key) {
    const panel = this._livePanel();
    return (panel && panel.sections.find((section) => section.key === key)) || null;
  }

  _isCurrent(stepId) {
    return this._w.currentStepId() === stepId;
  }
}
