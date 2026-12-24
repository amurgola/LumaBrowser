import PageIcons from './PageIcons.js';

export default class HeroCard {
  static STARTERS = [
    'Explain how this project is put together',
    'Find the bugs in the file I have open',
    'Add tests for the selected function',
  ];

  static TEMPLATES = {
    heroCard: `<div class="hero-card"><h2>${PageIcons.ICONS.logo}LumaBrowser is not connected</h2>`
      + '<p>The Code agent runs inside LumaBrowser: your local models, tools and agents, with this project as its workspace.</p>'
      + '<p class="err" res-display="item.message" res-prop="message"></p>'
      + '<div class="row"><button class="btn primary" data-a="start" res-onclick="res.startApp">Start LumaBrowser</button>'
      + '<button class="btn" data-a="reconnect" res-onclick="res.reconnect">Reconnect</button>'
      + '<button class="btn" data-a="settings" res-onclick="res.openSettings">Settings</button></div></div>',
    'heroCard:ready': `<div class="hero-card"><h2>${PageIcons.ICONS.logo}<span res-prop="title"></span></h2>`
      + '<p res-prop="intro"></p><div class="hero-starters" res-prop="starters" res-use="heroStarter"></div></div>',
    'heroCard:connecting': `<div class="hero-card"><h2>${PageIcons.ICONS.logo}Luma</h2>`
      + '<p><span class="spin"></span> <span res-prop="message"></span></p></div>',
    heroStarter: '<button class="starter" res-prop="text" res-onclick="res.useStarter"></button>',
  };

  static initialState() {
    return { heroShown: false, heroCards: [] };
  }

  static handlers(page) {
    return {
      startApp: () => page.host.send('start', {}),
      reconnect: () => page.host.send('reconnect', {}),
      openSettings: () => page.host.send('settings', {}),
      useStarter: (starter) => page.composer.useText(starter.text),
    };
  }

  static baseName(p) {
    const s = String(p || '').replace(/[\\/]+$/, '');
    const i = Math.max(s.lastIndexOf('/'), s.lastIndexOf('\\'));
    return i >= 0 ? s.slice(i + 1) : s || 'project';
  }

  constructor(view, page) {
    this._view = view;
    this._page = page;
  }

  hide() {
    this._view.state.heroShown = false;
  }

  paint() {
    const state = this._page.state;
    if (state.status === 'ready' && this._page.transcript.hasBlocks()) { this.hide(); return; }
    this._view.set({ heroCards: [HeroCard._card(state)], heroShown: true });
  }

  static _card(state) {
    if (state.status === 'ready') return HeroCard._readyCard(state);
    if (state.status === 'connecting' || state.status === 'starting') {
      const fallback = state.status === 'starting' ? 'Starting LumaBrowser…' : 'Connecting to LumaBrowser…';
      return { key: 'connecting', kind: 'connecting', message: state.statusMessage || fallback };
    }
    return { key: 'offline', kind: 'offline', message: state.statusMessage || '' };
  }

  static _modelName(state) {
    return state.modelLabel || state.model || '';
  }

  static _readyCard(state) {
    const who = state.agent ? state.agent.name : 'Code';
    const resumed = state.resumedMessages ? state.resumedMessages + ' messages resumed. ' : '';
    return {
      key: 'ready',
      kind: 'ready',
      title: who + ' in ' + HeroCard.baseName(state.root),
      intro: resumed + 'Ask for anything in this project: it reads, searches, edits and runs commands'
        + (HeroCard._modelName(state) ? ' with ' + HeroCard._modelName(state) : '') + '.',
      starters: HeroCard.STARTERS.map((text) => ({ key: text, text })),
    };
  }
}
