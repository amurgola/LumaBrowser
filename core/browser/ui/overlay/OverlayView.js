import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import OverlayMenuTemplates from './OverlayMenuTemplates.js';
import OverlayPanelTemplates from './OverlayPanelTemplates.js';
import OverlayPromptTemplates from './OverlayPromptTemplates.js';
import OverlaySetupTemplates from './OverlaySetupTemplates.js';
import OverlayTips from './OverlayTips.js';

export default class OverlayView {
  static MARKUP = '<div class="bd-slot" res="surfaces" res-use="surface" res-use-by="kind" res-container></div>'
    + '<div class="bd-row-tip" res="tipText" res-display="tipText" res-attr="{ style: tipStyle }"></div>';

  static TEMPLATES = {
    surface: '<div></div>',
    ...OverlayMenuTemplates.TEMPLATES,
    ...OverlayPanelTemplates.TEMPLATES,
    ...OverlayPromptTemplates.TEMPLATES,
    ...OverlaySetupTemplates.TEMPLATES,
  };

  constructor(root, api, win, input) {
    this._root = root;
    this._api = api;
    this._win = win;
    this._input = input;
    this._view = null;
    this._tips = new OverlayTips(win, {
      draw: (state) => this._view.set(state).flush(),
      element: () => this._root.querySelector('.bd-row-tip'),
    });
  }

  attach() {
    this._view = new ResonantView({
      markup: OverlayView.MARKUP,
      templates: OverlayView.TEMPLATES,
      state: { surfaces: [], tipText: '', tipStyle: '' },
      handlers: { ...this._input.handlers(), ...this._tips.handlers(), iconFailed: (row) => { row.iconSrc = ''; } },
    }).mount(this._root);
    this._tips.attach(this._root.ownerDocument);
    this._api.onContent((p) => this.render(p));
    this._api.onSetActive((p) => this.setActive(p));
    return this;
  }

  render({ surface, redrawn = false } = {}) {
    if (!redrawn) this._tips.hide();
    const shown = surface ? [OverlayView._keepDraft(surface, this.current())] : [];
    this._view.set({ surfaces: shown }).flush();
    if (redrawn) this._tips.hideIfOrphaned();
    this._win.requestAnimationFrame(() => this._win.requestAnimationFrame(() => this.measure()));
  }

  current() {
    return this._view.state.surfaces[0] || null;
  }

  measure() {
    const body = this._root.ownerDocument.body;
    const h = Math.ceil(body.getBoundingClientRect().height) || this._root.scrollHeight;
    this._api.measure(h);
  }

  setActive({ activeIndex } = {}) {
    const surface = this.current();
    for (const row of (surface && surface.rows) || []) {
      if (row.index != null) row.active = row.index === activeIndex;
    }
  }

  static _keepDraft(surface, previous) {
    if (!('draft' in surface)) return surface;
    const draft = previous && previous.key === surface.key ? previous.draft : surface.draft;
    return { ...surface, draft: draft || '' };
  }
}
