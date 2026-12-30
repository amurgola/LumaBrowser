import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import OverlayMenuTemplates from './OverlayMenuTemplates.js';
import OverlayPanelTemplates from './OverlayPanelTemplates.js';
import OverlayPromptTemplates from './OverlayPromptTemplates.js';
import OverlaySetupTemplates from './OverlaySetupTemplates.js';
import OverlayZoomTemplates from './OverlayZoomTemplates.js';
import OverlaySignIn from './OverlaySignIn.js';
import OverlaySignInTemplates from './OverlaySignInTemplates.js';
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
    ...OverlaySignInTemplates.TEMPLATES,
    ...OverlayZoomTemplates.TEMPLATES,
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
    this._signIn = new OverlaySignIn(api, () => this.current());
  }

  attach() {
    this._view = new ResonantView({
      markup: OverlayView.MARKUP,
      templates: OverlayView.TEMPLATES,
      state: { surfaces: [], maxHeight: 0, tipText: '', tipStyle: '' },
      handlers: { ...this._input.handlers(), ...this._tips.handlers(), ...this._signIn.handlers(), iconFailed: (row) => { row.iconSrc = ''; } },
    }).mount(this._root);
    this._tips.attach(this._root.ownerDocument);
    this._api.onContent((p) => this.render(p));
    this._api.onSetActive((p) => this.setActive(p));
    return this;
  }

  render({ surface, maxHeight = 0, redrawn = false } = {}) {
    if (!redrawn) this._tips.hide();
    const previous = this.current();
    const shown = surface ? [OverlayView._keepDraft(surface, previous)] : [];
    this._view.set({ maxHeight, surfaces: shown }).flush();
    if (surface && (!previous || previous.key !== surface.key)) this._focusFirstBox();
    if (redrawn) this._tips.hideIfOrphaned();
    this._win.requestAnimationFrame(() => this._win.requestAnimationFrame(() => this.measure()));
  }

  current() {
    return this._view.state.surfaces[0] || null;
  }

  _focusFirstBox() {
    const box = this._root.querySelector('[data-bd-autofocus]');
    if (box) box.focus();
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
    this._view.flush();
    const active = this._root.querySelector('.bd-active');
    if (active && typeof active.scrollIntoView === 'function') active.scrollIntoView({ block: 'nearest' });
  }

  static _keepDraft(surface, previous) {
    if (!('draft' in surface)) return surface;
    const draft = previous && previous.key === surface.key ? previous.draft : surface.draft;
    return { ...surface, draft: ResonantView.plain(draft || '') };
  }
}
