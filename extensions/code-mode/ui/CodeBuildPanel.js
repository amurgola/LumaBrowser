import CodePanelTemplates from './CodePanelTemplates.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class CodeBuildPanel {
  static GAP_PX = 12;

  constructor() {
    this._el = null;
    this._view = null;
    this._build = null;
    this._lanes = null;
    this._followed = null;
    this._barObserver = null;
  }

  get element() {
    return this._el;
  }

  get build() {
    return this._build;
  }

  setBuild(build) {
    this._build = build;
  }

  setLanes(lanes) {
    this._lanes = lanes;
  }

  ensure() {
    if (this._el && this._el.isConnected) return this._el;
    document.body.insertAdjacentHTML('beforeend', CodePanelTemplates.MARKUP);
    this._el = document.body.lastElementChild;
    this._view = new ResonantView({ templates: CodePanelTemplates.TEMPLATES, state: { ...CodePanelTemplates.INITIAL_STATE } })
      .mount(this._el).flush();
    return this._el;
  }

  render() {
    if (!this._view) return;
    if (Array.isArray(this._lanes) && this._lanes.length) return this._show(CodePanelTemplates.batchState(this._lanes));
    if (!this._build || !Array.isArray(this._build.files) || this._build.files.length === 0) return this.clear();
    return this._show(CodePanelTemplates.buildState(this._build));
  }

  clear() {
    if (!this._view) return;
    this._view.set({ open: false }).flush();
  }

  _show(content) {
    this._view.set({ ...content, open: true }).flush();
    this._followComposerBar();
  }

  _followComposerBar() {
    const bar = document.querySelector('.cm-composer-bar');
    if (!bar) return;
    this._placeAbove(bar);
    if (this._followed === bar || typeof ResizeObserver !== 'function') return;
    if (this._barObserver) this._barObserver.disconnect();
    this._barObserver = new ResizeObserver(() => this._placeAbove(bar));
    this._barObserver.observe(bar);
    this._followed = bar;
  }

  _placeAbove(bar) {
    const height = bar.getBoundingClientRect().height;
    const offset = height > 0 ? `bottom: ${Math.round(height + CodeBuildPanel.GAP_PX)}px` : null;
    this._view.set({ offset }).flush();
  }
}
