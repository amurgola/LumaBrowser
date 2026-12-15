import HeroCard from './HeroCard.js';
import PageIcons from './PageIcons.js';

export default class PageChrome {
  static initialState() {
    return { logoIcon: PageIcons.ICONS.logo, agentName: 'Luma', metaText: '', connClass: '', streaming: false, connected: false };
  }

  constructor(view, page) {
    this._view = view;
    this._page = page;
  }

  paint() {
    const state = this._page.state;
    this._view.set({
      agentName: state.status === 'ready' ? (state.agent ? state.agent.name : 'Code') : 'Luma',
      metaText: PageChrome.metaText(state),
      connClass: PageChrome.connClass(state),
      streaming: state.streaming,
      connected: state.status === 'ready',
    });
    this._page.composer.setPlaceholder(PageChrome.placeholder(state));
    this._page.composer.paintHint();
    this._page.hero.paint();
  }

  static placeholder(state) {
    if (state.status !== 'ready') return 'Connect to LumaBrowser to start';
    if (state.context.length) return 'Ask about the attached ' + (state.context.length === 1 ? 'item' : 'items') + '…';
    return state.streaming ? 'Type to queue a follow-up…' : 'Ask about this project…';
  }

  static connClass(state) {
    if (state.status === 'ready') return state.streaming ? 'busy' : 'ready';
    if (state.status === 'error') return 'error';
    return state.status === 'offline' ? '' : 'starting';
  }

  static metaText(state) {
    const bits = [];
    if (state.status === 'ready') { if (state.model) bits.push(state.model); bits.push(HeroCard.baseName(state.root)); }
    else if (state.status === 'starting') bits.push('starting LumaBrowser…');
    else if (state.status === 'connecting') bits.push('connecting…');
    else if (state.status === 'error') bits.push(state.statusMessage || 'error');
    else bits.push('not connected');
    return bits.join(' · ');
  }
}
