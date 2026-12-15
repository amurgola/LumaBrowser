import PageIcons from './PageIcons.js';

export default class ApprovalBar {
  static KEYS = Object.freeze({ y: 'once', a: 'run', n: 'reject', escape: 'reject' });

  static initialState() {
    return { approval: ApprovalBar._closed() };
  }

  static handlers(page) {
    return {
      allowOnce: () => page.approval.decide('once'),
      allowRun: () => page.approval.decide('run'),
      deny: () => page.approval.decide('reject'),
    };
  }

  constructor(view, container, page) {
    this._view = view;
    this._container = container;
    this._page = page;
    this.lastParams = null;
    document.addEventListener('keydown', (e) => this._onKeydown(e));
  }

  isOpen() {
    return this._view.state.approval.open;
  }

  show(p) {
    this.lastParams = p.params || null;
    this._page.transcript.setStatus(null);
    this._view.set({ approval: this._openBar(p) });
    this._page.composer.setSuggestion('');
    this._view.flush();
    this._container.querySelector('button').focus();
    this._page.transcript.autoscroll();
  }

  hide() {
    this._view.set({ approval: ApprovalBar._closed() });
  }

  decide(decision) {
    if (!this.isOpen()) return;
    this._page.host.send('approve', { decision });
    this.hide();
    this._page.transcript.setStatus('working');
    this._page.composer.focus();
  }

  _openBar(p) {
    const g = this._page.grammar;
    return {
      open: true,
      icon: PageIcons.ICONS.approval,
      title: 'Approval needed · ' + (g.toolStyle(p.tool).verb || p.tool),
      detail: p.detail || g.toolDetail(p.tool, p.params) || p.tool,
    };
  }

  static _closed() {
    return { open: false, icon: PageIcons.ICONS.approval, title: '', detail: '' };
  }

  _onKeydown(e) {
    if (!this.isOpen()) return;
    const key = String(e.key || '').toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(ApprovalBar.KEYS, key)) return;
    const decision = ApprovalBar.KEYS[key];
    e.preventDefault();
    this.decide(decision);
  }
}
