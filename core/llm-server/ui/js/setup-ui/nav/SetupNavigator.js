export default class SetupNavigator {
  static GRID_VIEWS = new Set(['settings', 'image', 'music']);

  static HEADERS = {
    settings: { eyebrow: 'LLM Server', title: 'LLM setup' },
    image: { eyebrow: 'Image Server', title: 'Image generation' },
    music: { eyebrow: 'Music Server', title: 'Music generation' },
    knowledge: { eyebrow: 'Your data', title: 'Knowledge and memory' },
    advanced: { eyebrow: 'LLM Server', title: 'Advanced' },
  };

  constructor({ doc = document, openers = {}, extensionTabs = null, tabNav }) {
    this._doc = doc;
    this._openers = openers;
    this._extensionTabs = extensionTabs;
    this._tabNav = tabNav;
    this._current = 'settings';
    this._pendingView = null;
  }

  start() {
    this._tabNav.start((view) => this.switchTo(view));
    this._tabNav.setCurrent(this._current);
    this.updateHeader(this._current);
  }

  go(view) {
    if (!view) return false;
    let v = String(view);
    if (!SetupNavigator.HEADERS[v] && v.indexOf('ext:') !== 0) v = 'ext:' + v;
    if (!this._hasButton(v)) { this._pendingView = v; return false; }
    this._pendingView = null;
    this.switchTo(v);
    return true;
  }

  flushPending() {
    if (this._pendingView) this.go(this._pendingView);
  }

  current() {
    return this._current;
  }

  switchTo(name) {
    this._current = name;
    this._tabNav.setCurrent(name);
    this.updateHeader(name);
    this._showPanes(name);
    this._lazyOpen(name);
    this._remember(name);
  }

  _remember(name) {
    const view = this._doc.defaultView;
    const api = view && view.llmDiagAPI;
    if (!api || !api.palette || typeof api.palette.record !== 'function') return;
    const title = (SetupNavigator.HEADERS[name] && SetupNavigator.HEADERS[name].title) || this._extensionLabel(name) || name;
    try { api.palette.record({ kind: 'setup', ref: name, title }); } catch (_) {}
  }

  updateHeader(name) {
    const eyebrow = this._doc.getElementById('pageEyebrow');
    const title = this._doc.getElementById('pageTitle');
    if (!title) return;
    const preset = SetupNavigator.HEADERS[name];
    if (preset) {
      if (eyebrow) eyebrow.textContent = preset.eyebrow;
      title.textContent = preset.title;
      return;
    }
    if (eyebrow) eyebrow.textContent = 'Extension';
    title.textContent = this._extensionLabel(name) || name || 'Setup';
  }

  _showPanes(name) {
    const grid = this._doc.querySelector('.grid');
    const inGrid = SetupNavigator.GRID_VIEWS.has(name);
    for (const pane of this._doc.querySelectorAll('[data-view-pane]')) {
      if (pane === grid) {
        pane.hidden = !inGrid;
        if (inGrid) pane.setAttribute('data-view-pane', name);
      } else {
        pane.hidden = pane.dataset.viewPane !== name;
      }
    }
  }

  _lazyOpen(name) {
    const opener = this._openers[name];
    if (typeof opener === 'function') { try { opener(); } catch (_) {} }
    if (name.indexOf('ext:') === 0 && this._extensionTabs) {
      try { this._extensionTabs.show(name.slice(4)); } catch (_) {}
    }
  }

  _hasButton(view) {
    return !!SetupNavigator.HEADERS[view] || this._extensionLabel(view) !== null;
  }

  _extensionLabel(view) {
    return view.indexOf('ext:') === 0 ? this._tabNav.label(view.slice(4)) : null;
  }
}
