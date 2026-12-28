import SelectorText from '../common/SelectorText.js';

export default class ModeContext {
  constructor(ctx) {
    this._ctx = ctx;
  }

  forHooks() {
    const ctx = this._ctx;
    const { state } = ctx;
    return {
      api: ctx.api,
      get conversationId() { return state.activeId; },
      get modeId() { return state.activeMode; },
      get meta() { return state.activeMeta; },
      get rootEl() { return ctx.els.main; },
      busy: () => state.busy(),
      sendTurn: (text) => ctx.sender.submit(text),
      setMeta: (patch) => this._setMeta(patch),
      applyBackground: (b64OrUrl, mime) => ctx.theme.applyBackground(b64OrUrl, mime),
      clearBackground: () => ctx.theme.clear(),
      setTitle: (title) => this._setTitle(title),
      showCode: () => this._showCode(),
      refresh: () => { if (state.activeId) ctx.conversation.open(state.activeId); },
    };
  }

  forEvents() {
    const base = this.forHooks();
    base.turnElForMessage = (messageId) => {
      if (messageId) {
        const hit = this._ctx.els.scroll.querySelector('.cm-turn[data-msg-id="' + SelectorText.attrValue(messageId) + '"]');
        if (hit) return hit;
      }
      const live = this._ctx.stream.turnEl();
      const liveId = live && live.dataset ? live.dataset.msgId : '';
      return messageId && liveId && liveId !== messageId ? null : live;
    };
    base.streamingTurnEl = () => this._ctx.stream.turnEl();
    return base;
  }

  composerEls() {
    const barEl = this._ctx.els.composerBar;
    const bar = barEl && barEl.querySelector('.cm-composer');
    return { composer: bar || null, textarea: bar ? bar.querySelector('textarea') : null, bar: barEl };
  }

  callHook(name, ...args) {
    const def = this._ctx.state.activeModeDef;
    if (!def || typeof def[name] !== 'function') return undefined;
    try { return def[name](...args); } catch (_) { return undefined; }
  }

  async callHookAsync(name, ...args) {
    const def = this._ctx.state.activeModeDef;
    if (!def || typeof def[name] !== 'function') return undefined;
    try { return await def[name](...args); } catch (_) { return undefined; }
  }

  async _setTitle(title) {
    const ctx = this._ctx;
    const id = ctx.state.activeId;
    const text = String(title == null ? '' : title).trim();
    if (!id || !text) return;
    try {
      await ctx.api.conv.rename(id, text);
      await ctx.convList.refresh();
    } catch (_) {}
    if (ctx.state.activeId === id) ctx.main.setTitle(text);
  }

  async _showCode() {
    const available = await this._ctx.codeSurface.report();
    if (available) window.dispatchEvent(new CustomEvent('luma-switch-mode', { detail: 'code' }));
    return available;
  }

  async _setMeta(patch) {
    const { state, api } = this._ctx;
    const data = { ...((state.activeMeta && state.activeMeta.data) || {}), ...((patch && patch.data) || {}) };
    state.activeMeta = { mode: state.activeMode, data };
    try { if (state.activeId) await api.conv.meta.set(state.activeId, state.activeMeta); } catch (_) {}
    return state.activeMeta;
  }
}
