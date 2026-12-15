import GameStripTemplates from './GameStripTemplates.js';
import ComposerStrip from '../../../core/llm-server/ui/js/chat/composer/ComposerStrip.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class GameStrip extends ComposerStrip {
  static ORDER = 40;

  static CLASS_NAME = 'gm-strip';

  constructor(actions) {
    super(null, GameStrip.CLASS_NAME, GameStrip.ORDER);
    this._actions = actions;
    this._game = null;
    this._note = null;
    this._collapsed = true;
  }

  get mounted() {
    return !!(this._element && this._element.isConnected);
  }

  show(game) {
    this._game = game || null;
    this.paint();
  }

  reset() {
    this._game = null;
    this._note = null;
    this.unmount();
  }

  note(text, isErr) {
    this._note = { text: String(text || ''), isErr: !!isErr };
    this.paint();
  }

  createView() {
    return new ResonantView({
      markup: GameStripTemplates.MARKUP,
      templates: GameStripTemplates.TEMPLATES,
      state: { ...GameStripTemplates.INITIAL_STATE },
      handlers: {
        collapse: () => this._toggleCollapsed(),
        play: () => this._run('play'),
        popout: () => this._run('popout'),
        export: () => this._run('export'),
        last: () => this._run(GameStripTemplates.isAiGame(this._game) ? 'newgame' : 'share'),
      },
    });
  }

  viewState() {
    if (!GameStripTemplates.hasContent(this._game)) return null;
    return GameStripTemplates.state(this._game, { collapsed: this._collapsed, note: this._note });
  }

  _toggleCollapsed() {
    this._collapsed = !this._collapsed;
    this.paint();
  }

  _run(name) {
    if (!this._game || !this._game.playable) return;
    const handler = this._actions[name];
    if (typeof handler === 'function') handler();
  }
}
