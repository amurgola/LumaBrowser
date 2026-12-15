import ThinkingText from './ThinkingText.js';
import TurnData from './TurnData.js';

export default class ThinkPane {
  static LIVE_MS = 1500;

  constructor(ctx) {
    this._ctx = ctx;
  }

  isThinkingNow(m) {
    const { state } = this._ctx;
    if (!m || m !== state.streamMsg || !state.streaming) return false;
    return (Date.now() - (m._reasonAt || 0)) < ThinkPane.LIVE_MS;
  }

  static facts(m, thinkingNow, now = Date.now()) {
    const start = m && m._reasonStart;
    let elapsedMs = null;
    if (start) elapsedMs = (thinkingNow ? now : (m._reasonAt || now)) - start;
    return { elapsedMs, tokens: m && Number.isFinite(m.reasoningTokens) ? m.reasoningTokens : null };
  }

  static MARKUP = '<div class="cm-think" res-display="thinkShown" res-style="thinkOpen ? \'open\' : \'\'">'
    + '<button class="cm-think-sum" res="thinkSummary" res-onclick="res.toggleThink"></button>'
    + '<div class="cm-think-body" res="thinkText"></div></div>';

  model(m) {
    const thinkingNow = this.isThinkingNow(m);
    const live = !!m && m === this._ctx.state.streamMsg;
    const fallback = live && !m._tc;
    return {
      thinkShown: TurnData.hasReasoning(m.reasoning),
      thinkOpen: m._thinkOpen !== undefined ? m._thinkOpen === true : fallback,
      thinkSummary: ThinkingText.summary(m.reasoning, live && thinkingNow, ThinkPane.facts(m, thinkingNow)),
      thinkText: String(m.reasoning || ''),
    };
  }

  static handlers(m, turn) {
    return {
      toggleThink: () => {
        m._thinkOpen = !turn.state.thinkOpen;
        turn.set({ thinkOpen: m._thinkOpen });
      },
    };
  }

  static scrollToEnd(pane) {
    const b = pane && pane.querySelector('.cm-think-body');
    if (b) b.scrollTop = b.scrollHeight;
  }
}
