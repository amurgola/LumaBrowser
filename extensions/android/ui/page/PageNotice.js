import ResonantView from '/llm-ui/js/resonant/ResonantView.js';

export default class PageNotice {
  static CHOICE = '<button type="button" res-prop="label" res-onclick="res.runChoice"></button>';

  constructor(root = document.getElementById('notice')) {
    this._action = null;
    this._choiceRuns = new Map();
    this._view = new ResonantView({
      templates: { noticeChoice: PageNotice.CHOICE },
      state: { shown: true, text: '', actionLabel: '', choices: [] },
      handlers: {
        runAction: () => { if (this._action) this._action.run(); },
        runChoice: (choice) => { const run = this._choiceRuns.get(choice.key); if (run) run(); },
      },
    }).mount(root).flush();
  }

  show(text, action = null) {
    this._action = action;
    this._choiceRuns.clear();
    this._view.set({ shown: true, text, actionLabel: action ? action.label : '', choices: [] }).flush();
  }

  choose(text, choices) {
    this.show(text);
    choices.forEach((choice, index) => this._choiceRuns.set(`choice-${index}`, choice.run));
    this._view.set({ choices: choices.map((choice, index) => ({ key: `choice-${index}`, label: String(choice.label) })) }).flush();
  }

  hide() {
    this._view.set({ shown: false }).flush();
  }
}
