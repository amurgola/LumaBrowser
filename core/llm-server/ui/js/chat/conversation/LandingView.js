import PersonaSeeds from './PersonaSeeds.js';
import LandingStarts from './LandingStarts.js';
import ChatIcons from '../ChatIcons.js';
import ComposerView from '../composer/ComposerView.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class LandingView {
  static SEEDS = '<div class="cm-starters" res="seeds" res-use="landingSeed" res-container></div>';
  static STARTS = '<div class="cm-starts" data-cm-starts res="starts" res-use="landingStart" res-use-by="kind" res-container></div>';

  static _startCard(icon) {
    return '<button type="button" class="cm-start" res-style="\'cm-start--\' + item.kind + (item.on ? \' cm-start--on\' : \'\')" '
      + 'res-attr="{ \'data-start\': item.index }" res-onclick="res.start"><span class="cm-start-title">' + icon
      + '<span class="cm-start-name" res-prop="title"></span></span><span class="cm-start-desc" res-prop="desc"></span></button>';
  }

  static TEMPLATES = {
    landingSeed: '<button class="cm-chip" res-attr="{ \'data-seed\': item.seed }" res-prop="text" res-format="seedFace" res-onclick="res.fillSeed"></button>',
    landingStart: LandingView._startCard(''),
    'landingStart:tab': LandingView._startCard('<span class="cm-start-icon">' + ChatIcons.globe
      + '<img alt="" res-attr="{ src: item.favicon || null }" res-display="item.favicon && !item.faviconFailed" res-onerror="res.dropFavicon"></span>'),
    'landingStart:conversation': LandingView._startCard('<span class="cm-start-icon">' + ChatIcons.clock + '</span>'),
  };

  static TRANSFORMS = {
    seedFace: (text, item) => ((item && item.icon) || '') + HtmlEscaper.escape(text == null ? '' : String(text)),
  };

  constructor(ctx) {
    this._ctx = ctx;
    this._starts = null;
  }

  render() {
    this._resetState();
    this._resetChrome();
    const seeds = PersonaSeeds.resolve(null);
    this._ctx.els.scroll.innerHTML = LandingView._markup(seeds.length > 0);
    const wrap = this._ctx.els.scroll.querySelector('.cm-landing');
    this._starts = null;
    if (seeds.length) this._drawSeeds(wrap, seeds);
    else this._starts = this._drawStarts(wrap);
    this._ctx.composer.wire(wrap);
    if (this._ctx.models) this._ctx.models.renderPill();
    if (!this._override()) this._fillStarts(wrap);
  }

  refreshStarts() {
    const wrap = this._ctx.els.scroll.querySelector('.cm-landing');
    if (wrap && !this._override()) return this._fillStarts(wrap);
    return Promise.resolve();
  }

  _drawSeeds(wrap, seeds) {
    new ResonantView({
      templates: LandingView.TEMPLATES,
      transforms: LandingView.TRANSFORMS,
      state: { seeds: seeds.map(([text, icon, seed], index) => ({ key: index + ':' + seed, text, icon: icon || '', seed })) },
      handlers: { fillSeed: (row) => this._fill(row.seed) },
    }).mount(wrap.querySelector('.cm-starters')).flush();
  }

  _drawStarts(wrap) {
    const element = wrap.querySelector('[data-cm-starts]');
    const view = new ResonantView({
      templates: LandingView.TEMPLATES,
      state: { starts: [] },
      handlers: {
        start: (card) => this._start(card),
        dropFavicon: (card) => { card.faviconFailed = true; view.flush(); },
      },
    }).mount(element);
    return { view, element };
  }

  async _fillStarts(wrap) {
    const ctx = this._ctx;
    const [tabs, persona] = await Promise.all([
      ctx.tabs && ctx.tabs.available() ? ctx.tabs.list() : [],
      this._persona(),
    ]);
    const starts = this._starts;
    if (!starts || !wrap.isConnected || !wrap.contains(starts.element)) return;
    const cards = LandingStarts.build({ tabs, conversations: ctx.state.conversations, seeds: PersonaSeeds.forPersona(persona) });
    starts.view.set({ starts: cards.map((card, index) => ({ ...card, key: index + ':' + card.kind + ':' + card.title, index, on: false, faviconFailed: false })) });
    starts.view.flush();
  }

  _persona() {
    const api = this._ctx.api;
    if (!this._personaP) {
      this._personaP = api && typeof api.getPersona === 'function'
        ? Promise.resolve(api.getPersona()).catch(() => 'chat')
        : Promise.resolve('chat');
    }
    return this._personaP;
  }

  async _start(card) {
    if (!card) return;
    if (card.kind === 'tab') {
      await this._ctx.tabs.attach(card.tab, null);
      const ok = this._ctx.state.attachments.some((f) => f.page && f.page.tabId === card.tab.id);
      card.on = ok;
      card.desc = ok ? 'Attached to your message' : 'This page could not be read';
      this._starts.view.flush();
    } else if (card.kind === 'conversation') this._ctx.conversation.open(card.id);
    else this._fill(card.seed);
  }

  _fill(text) {
    const ta = this._ctx.root.querySelector('.cm-composer textarea');
    if (ta) { ta.value = text; ta.focus(); ta.dispatchEvent(new Event('input')); }
  }

  _override() {
    const seeds = window.LumaLandingSeeds;
    return Array.isArray(seeds) && seeds.length > 0;
  }

  isShowing() {
    const scroll = this._ctx.els.scroll;
    return !!(scroll && scroll.querySelector('.cm-landing'));
  }

  _resetState() {
    const ctx = this._ctx;
    const { state } = ctx;
    ctx.launcher.leaveActive();
    state.activeId = null;
    state.activeTaskId = null;
    state.activeTriggerId = null;
    state.messages = [];
    state.lastUsage = null;
    state.firstTurn = false;
    state.enterPlainChat();
    state.timingsByMsgId.clear();
    state.previewByMsgId.clear();
  }

  _resetChrome() {
    const ctx = this._ctx;
    ctx.theme.clear();
    ctx.panel.close();
    ctx.codeSurface.report();
    ctx.main.hideTitle();
    ctx.main.showArtifactsButton(false);
    ctx.previewSlot.release();
    ctx.main.clearComposerBar();
  }

  static _markup(seeds) {
    return '<div class="cm-landing">'
      + '<div class="cm-landing-col">'
      + '<h1 class="cm-landing-title">Where do you want to start?</h1>'
      + '<p class="cm-landing-context" data-cm-landing-context></p>'
      + ComposerView.html(true)
      + (seeds ? LandingView.SEEDS : LandingView.STARTS)
      + '</div>'
      + '</div>';
  }
}
