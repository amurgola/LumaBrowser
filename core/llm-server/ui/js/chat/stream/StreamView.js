import ChatIcons from '../ChatIcons.js';
import ReplyChoices from '../turns/ReplyChoices.js';
import ThinkPane from '../turns/ThinkPane.js';
import TurnData from '../turns/TurnData.js';
import TurnView from '../turns/TurnView.js';
import HtmlPatcher from '../../dom/HtmlPatcher.js';
import MarkdownRenderer from '../../markdown/MarkdownRenderer.js';
import StreamFade from './StreamFade.js';
import StreamImages from './StreamImages.js';

export default class StreamView {
  static THROTTLE_MS = 55;

  constructor(ctx) {
    this._ctx = ctx;
    this._sink = null;
    this._timer = null;
    this._status = '';
    this._fade = new StreamFade();
    this._images = new StreamImages();
    this._observer = null;
    this._liveBody = null;
  }

  append(opts) {
    const thread = this._ctx.els.scroll.querySelector('.cm-thread');
    if (!thread) return;
    const replace = opts && opts.replace;
    const carried = replace ? String(this._ctx.state.streamMsg.content || '') : null;
    StreamView._retireOlderTurnControls(thread);
    const turnEl = this._ctx.turns.render(this._ctx.state.streamMsg);
    if (replace && replace.parentElement === thread) replace.replaceWith(turnEl);
    else thread.insertBefore(turnEl, thread.querySelector('.cm-thread-foot'));
    const turn = TurnView.of(turnEl);
    if (turn) this._bindBody(turn, carried);
  }

  turnEl() {
    const thread = this._ctx.els.scroll.querySelector('.cm-thread');
    return thread ? thread.querySelector('.cm-turn[data-streaming="1"]') : null;
  }

  turnView() {
    return TurnView.of(this.turnEl());
  }

  write(text) {
    if (this._sink) this._sink.write(text);
  }

  rewind(n) {
    if (this._sink) this._sink.rewind(n);
  }

  showStatus(text) {
    const turn = this.turnView();
    if (this._status === text || !turn) return;
    this._status = text;
    turn.state.updateElement('liveAnswer');
  }

  endSink() {
    if (!this._sink) return;
    try { this._sink.end(); } catch (_) {}
    this._sink = null;
  }

  settle(body) {
    this._unwatch();
    this._ctx.replyTables.carry(this._liveBody, body);
    this._liveBody = null;
    if (body) this._images.apply(body);
    this._images.reset();
    this._fade.settle(body);
  }

  cancelRender() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
  }

  scheduleRender() {
    if (this._timer) return;
    this._timer = setTimeout(() => { this._timer = null; this._render(); }, StreamView.THROTTLE_MS);
  }

  static _retireOlderTurnControls(thread) {
    thread.querySelectorAll('.cm-turn').forEach((element) => {
      const turn = TurnView.of(element);
      if (turn) turn.set({ editable: false, choices: [], editing: false });
    });
  }

  _bindBody(turn, carried) {
    if (carried === null) {
      this._status = '';
      this._fade.reset();
      this._images.reset();
    }
    turn.state.format('liveAnswer', (raw, meta) => (raw
      ? MarkdownRenderer.render(ReplyChoices.stripStreaming(raw), { streaming: !(meta && meta.done) })
      : ChatIcons.pulse() + (this._status ? ' ' + this._status : '')));
    turn.set({ liveAnswer: carried || '' });
    this._watch(turn.find('.cm-asst-body'));
    this._sink = turn.state.stream('liveAnswer', { throttle: StreamView.THROTTLE_MS, patch: HtmlPatcher.apply });
  }

  _watch(body) {
    this._unwatch();
    this._liveBody = body || null;
    if (!body || typeof MutationObserver !== 'function') return;
    const observer = new MutationObserver(() => {
      this._images.apply(body);
      this._fade.apply(body);
      observer.takeRecords();
    });
    observer.observe(body, { childList: true, subtree: true });
    this._observer = observer;
  }

  _unwatch() {
    if (this._observer) { this._observer.disconnect(); this._observer = null; }
  }

  _render() {
    const turn = this.turnView();
    const m = this._ctx.state.streamMsg;
    if (!turn || !m) return;
    const sel = window.getSelection ? window.getSelection() : null;
    if (sel && !sel.isCollapsed && sel.anchorNode && turn.element.contains(sel.anchorNode)) { this.scheduleRender(); return; }
    if (m.content && !m._tc) { m._tc = true; delete m._thinkOpen; }
    turn.refresh();
    if (TurnData.hasReasoning(m.reasoning) && !m._tc) ThinkPane.scrollToEnd(turn.find('.cm-think'));
    this._ctx.previewSlot.poke();
    this._ctx.main.maybeScroll();
  }
}
