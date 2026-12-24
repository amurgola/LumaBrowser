import ContextChips from './ContextChips.js';

export default class Transcript {
  static STICK_DISTANCE_PX = 40;

  static initialState() {
    return { blocks: [], liveStatus: [] };
  }

  static handlers(page) {
    return {
      openFile: (row) => page.host.send('openFile', { path: row.path }),
      stepAction: (action) => page.host.send(action.message, { path: action.path }),
      toggleReasoning: (row) => { row.open = !row.open; },
      scrolled: () => page.transcript.trackScroll(),
    };
  }

  constructor(view, el, grammar) {
    this._view = view;
    this._el = el;
    this._grammar = grammar;
    this._stickToBottom = true;
    this._scrollQueued = false;
    this._lastKey = 0;
    this.status = null;
    this.messages = [];
  }

  push(row) {
    const blocks = this._view.state.blocks;
    this._lastKey += 1;
    row.key = this._lastKey;
    blocks.push(row);
    this.autoscroll();
    return blocks[blocks.length - 1];
  }

  remove(row) {
    const blocks = this._view.state.blocks;
    const index = blocks.findIndex((block) => block.key === row.key);
    if (index !== -1) blocks.splice(index, 1);
  }

  elementOf(row) {
    this._view.flush();
    return this._el.scroller.querySelector(`[data-block="${row.key}"]`);
  }

  autoscroll() {
    if (!this._stickToBottom || this._scrollQueued) return;
    this._scrollQueued = true;
    requestAnimationFrame(() => {
      this._scrollQueued = false;
      this._view.flush();
      this._el.scroller.scrollTop = this._el.scroller.scrollHeight;
    });
  }

  hasBlocks() {
    return this._view.state.blocks.length > 0;
  }

  clear() {
    this.messages = [];
    this._view.set({ blocks: [], liveStatus: [] });
  }

  user(text, context) {
    const contextText = context && context.length ? context.map((item) => ContextChips.label(item)).join('  ') : '';
    this.messages.push({ role: 'user', content: text });
    return this.push({ kind: 'user', text, contextText });
  }

  answered(text) {
    this.messages.push({ role: 'assistant', content: text });
  }

  error(message) {
    return this.push({ kind: 'error', text: message || 'unknown error' });
  }

  note(text, level) {
    return this.push({ kind: 'note', text, level: level || '' });
  }

  artifact(title, type) {
    return this.push({ kind: 'artifact', title: title || 'artifact', typeText: type ? '(' + type + ')' : '' });
  }

  summary({ aborted, iterations, tokens, secs, tps }) {
    const bits = [aborted ? 'stopped' : 'done'];
    if (iterations) bits.push(iterations + ' step' + (iterations === 1 ? '' : 's'));
    if (tokens) bits.push(this._grammar.fmtTokens(tokens) + ' tokens');
    if (tps) bits.push(tps.toFixed(0) + ' tok/s');
    if (secs != null) bits.push(secs.toFixed(1) + 's');
    return this.push({ kind: 'summary', stopped: !!aborted, text: bits.join(' · ') });
  }

  setStatus(text) {
    this.status = text || null;
    this._view.state.liveStatus = this.status ? [{ key: 'status', text: this.status }] : [];
    this.autoscroll();
  }

  trackScroll() {
    const scroller = this._el.scroller;
    this._stickToBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < Transcript.STICK_DISTANCE_PX;
  }
}
