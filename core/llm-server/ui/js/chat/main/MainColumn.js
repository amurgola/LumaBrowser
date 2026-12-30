import ChatIcons from '../ChatIcons.js';
import SelectorText from '../common/SelectorText.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class MainColumn {
  static NEAR_BOTTOM_PX = 80;

  static MARKUP = '<div class="cm-topbar"></div>'
    + '<div class="cm-scroll"></div>'
    + '<button type="button" class="cm-jump-latest" res-display="jumpShown" res-onclick="res.jumpLatest"><span>New text</span>'
    + ChatIcons.chevron + '</button>';

  static TOP_BAR = '<button class="cm-title-btn" res-display="titleShown" res-onclick="res.titleMenu"><span res="titleText"></span>'
    + ChatIcons.chevron + '</button>'
    + '<button type="button" class="cm-topbar-artifacts" title="View and manage artifacts in this conversation" '
    + 'res-display="artifactsShown" res-style="artifactsActive ? \'active\' : \'\'" res-onclick="res.artifacts">'
    + ChatIcons.doc + '<span class="cm-topbar-artifacts-label">Artifacts</span>'
    + '<span class="cm-topbar-artifacts-count" data-cm-art-count res="artifactsCount"></span></button>';

  constructor(ctx) {
    this._ctx = ctx;
    this._topBar = null;
    this._jump = null;
  }

  build() {
    const { els } = this._ctx;
    els.main.innerHTML = MainColumn.MARKUP;
    this._topBar = new ResonantView({
      markup: MainColumn.TOP_BAR,
      state: { titleShown: false, titleText: 'New chat', artifactsShown: false, artifactsCount: '', artifactsActive: false },
      handlers: { titleMenu: (item, e) => this._onTitleClick(e), artifacts: () => this._ctx.artsSidebar.toggleScoped() },
    }).mount(els.main.querySelector('.cm-topbar')).flush();
    els.scroll = els.main.querySelector('.cm-scroll');
    els.scroll.addEventListener('scroll', () => this._onScroll());
    window.addEventListener('resize', () => this._ctx.previewSlot.poke());
    els.scroll.addEventListener('click', (e) => this._ctx.tableSort.onClick(e));
    this._ctx.codeBar.install();
    this._ctx.replyTables.install();
    this._jump = new ResonantView({
      state: { jumpShown: false },
      handlers: { jumpLatest: () => { this._ctx.state.autoScrollPaused = false; this.pinBottom(); this.updateJumpPill(); } },
    }).mount(els.main.querySelector('.cm-jump-latest')).flush();
  }

  titleText() {
    return this._topBar ? this._topBar.state.titleText : '';
  }

  setTitle(text) {
    if (this._topBar) this._topBar.set({ titleText: text }).flush();
  }

  showTitle(text) {
    this._topBar.set({ titleShown: true, titleText: text }).flush();
  }

  hideTitle() {
    this._topBar.set({ titleShown: false }).flush();
  }

  showArtifactsButton(shown) {
    if (this._topBar) this._topBar.set({ artifactsShown: !!shown }).flush();
  }

  showArtifactsCount(count) {
    if (this._topBar) this._topBar.set({ artifactsShown: count > 0, artifactsCount: count > 0 ? String(count) : '' }).flush();
  }

  markArtifactsOpen(open) {
    if (this._topBar) this._topBar.set({ artifactsActive: !!open }).flush();
  }

  showStaticView(title) {
    const { els } = this._ctx;
    this.showTitle(title);
    this.showArtifactsButton(false);
    this.clearComposerBar();
    els.scroll.innerHTML = '';
  }

  clearComposerBar() {
    const bar = this._ctx.els.composerBar;
    bar.style.display = 'none';
    bar.innerHTML = '';
  }

  syncActiveTitle() {
    const { state } = this._ctx;
    if (!state.activeId || state.activeTaskId || state.activeTriggerId) return;
    const c = state.conversations.find((x) => x.id === state.activeId);
    if (c && c.title) this.setTitle(c.title);
  }

  pinBottom() {
    const scroll = this._ctx.els.scroll;
    scroll.scrollTop = scroll.scrollHeight;
  }

  revealMessage(messageId) {
    const scroll = this._ctx.els.scroll;
    const turn = messageId && scroll ? scroll.querySelector('.cm-turn[data-msg-id="' + SelectorText.attrValue(messageId) + '"]') : null;
    if (!turn) return false;
    if (typeof turn.scrollIntoView === 'function') turn.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return true;
  }

  maybeScroll() {
    if (!this._ctx.state.autoScrollPaused) this.pinBottom();
    this.updateJumpPill();
  }

  updateJumpPill() {
    const { state } = this._ctx;
    if (this._jump) this._jump.set({ jumpShown: !!(state.streaming && state.autoScrollPaused) });
  }

  _onTitleClick(e) {
    const { state } = this._ctx;
    if (state.activeTaskId) {
      const t = state.schedTasks.find((x) => x.id === state.activeTaskId);
      if (t) this._ctx.taskMenu.open(e, t);
      return;
    }
    if (state.activeTriggerId) {
      const t = state.triggers.find((x) => x.id === state.activeTriggerId);
      if (t) this._ctx.triggerMenu.open(e, t);
      return;
    }
    if (!state.activeId) return;
    const c = state.conversations.find((x) => x.id === state.activeId) || { id: state.activeId, title: this.titleText() };
    this._ctx.convMenu.open(e, c);
  }

  _onScroll() {
    const { els, state } = this._ctx;
    const s = els.scroll;
    state.autoScrollPaused = !(s.scrollHeight - s.scrollTop - s.clientHeight < MainColumn.NEAR_BOTTOM_PX);
    this.updateJumpPill();
    this._ctx.previewSlot.poke();
  }
}
