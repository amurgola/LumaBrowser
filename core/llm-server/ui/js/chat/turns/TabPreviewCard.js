import ChatIcons from '../ChatIcons.js';

export default class TabPreviewCard {
  static MARKUP = '<div class="cm-tabpreview" res-display="tabShown" '
    + 'res-style="(tabLive ? \'live\' : \'\') + (tabEmpty ? \' empty\' : \'\')">'
    + '<div class="cm-tp-head"><span class="cm-tp-ic" res="tabIcon" res-html></span><span class="cm-tp-label" res="tabLabel"></span>'
    + '<button type="button" class="cm-tp-open" res-display="tabLive" res-onclick="res.openTab">Open tab</button></div>'
    + '<div class="cm-tp-slot"><img class="cm-tp-frame" res-display="tabFrame" res-attr="{ src: tabFrame || null, alt: tabFrameAlt }"></div>'
    + '</div>';

  static TEMPLATES = {};

  static LIVE_ICON = '<span class="cm-tp-pulse"></span>';

  constructor(ctx) {
    this._ctx = ctx;
  }

  model(m, streaming) {
    const pv = m && m._preview;
    const api = this._ctx.api;
    const live = !!(pv && pv.live && streaming && api && api.tabPreview);
    const shown = !!pv && (live || !pv.live);
    const frame = shown && pv.frame && pv.frame.dataUrl ? pv.frame.dataUrl : '';
    return {
      tabShown: shown,
      tabLive: live,
      tabEmpty: shown && !live && !frame,
      tabIcon: live ? TabPreviewCard.LIVE_ICON : ChatIcons.tools,
      tabLabel: live ? 'Working in a browser tab' : 'Browser tab (finished)',
      tabFrame: frame,
      tabFrameAlt: live ? '' : 'Final state of the browser tab the agent used',
    };
  }

  handlers() {
    return {
      openTab: () => {
        const api = this._ctx.api;
        if (api && api.tabPreview) { try { api.tabPreview.focus(); } catch (_) {} }
      },
    };
  }

  place(turn) {
    if (turn.state.tabLive) this._ctx.previewSlot.bind(turn.find('.cm-tp-slot'));
  }

  applyFrame(payload) {
    const m = this._ctx.state.streamMsg;
    if (!m || !m._preview || !payload || !payload.dataUrl) return;
    if (m._preview.tabId !== payload.tabId) return;
    m._preview.frame = { dataUrl: payload.dataUrl, width: payload.width, height: payload.height };
    const turn = this._ctx.stream.turnView();
    if (turn) turn.set(this.model(m, true));
  }
}
