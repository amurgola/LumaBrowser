import MarkdownRenderer from '../../../../../core/llm-server/ui/js/markdown/MarkdownRenderer.js';
import HtmlEscaper from '../../../../../core/llm-server/ui/js/format/HtmlEscaper.js';
import ResonantView from '../../../../../core/llm-server/ui/js/resonant/ResonantView.js';

class LumabytePanel {
  static STARTS = ['What am I looking at?', 'Summarize what is on screen', 'What should I do next here?'];

  static MAX_INPUT_PX = 140;

  static NEAR_BOTTOM_PX = 40;

  static TEMPLATES = {
    lbItem: '<div class="msg bot" res-style="error ? \'err\' : \'\'" res-prop="html" res-html></div>',
    'lbItem:user': '<div class="msg user" res-prop="text"></div>',
    'lbItem:steps': '<div class="steps" res-prop="lines" res-use="lbStep"></div>',
    'lbItem:empty': '<div class="empty"><div class="empty-title" res-prop="title"></div>'
      + '<div class="empty-sub">Each message takes a fresh look at the window. Nothing is captured in between.</div>'
      + '<div class="starts" res-prop="starts" res-use="lbStart"></div>'
      + '<button class="resume" id="resumeBtn" type="button" res-display="resumeShown" res-onclick="res.resume">Continue the last conversation<span res-prop="resumeMeta"></span></button>'
      + '</div>',
    lbStart: '<button class="start" type="button" res-prop="text" res-attr="{ style: \'--i:\' + index }" res-onclick="res.start"></button>',
    lbStep: '<div class="step" res-style="state" res-attr="{ \'data-i\': index }" res-prop="text"></div>',
  };

  constructor() {
    this._items = [];
    this._nextKey = 0;
    this._live = null;
    this._steps = null;
    this._seen = null;
    this._caps = null;
    this._previous = null;
    this._app = '';
    this._view = new ResonantView({
      templates: LumabytePanel.TEMPLATES,
      state: {
        side: null, entered: false, busy: false, whereText: '', placeholder: 'Ask about this window', draft: '',
        sendDisabled: true, statusText: '', seesText: '', seesWarn: false, seesTitle: '', items: [], hasMessages: false,
      },
      handlers: this._handlers(),
    }).mount(document.body).flush();
  }

  start() {
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') window.lumabyte.call('close'); });
    window.addEventListener('focus', () => this._refreshCaps());
    window.lumabyte.onEvent((event) => this._onEvent(event));
    this._load();
  }

  _handlers() {
    return {
      submit: (_, event) => this._submit(event),
      inputKey: (_, event) => this._inputKey(event),
      typed: () => this._autosize(),
      start: (starter) => this._send(starter.text),
      resume: () => this._resumeLast(),
      newChat: () => this._newChat(),
      openInLuma: () => window.lumabyte.call('openInLuma'),
      detach: () => window.lumabyte.call('detach'),
      close: () => window.lumabyte.call('close'),
    };
  }

  async _load() {
    const reply = await window.lumabyte.call('state');
    if (!reply || !reply.success) return;
    this._app = reply.app;
    this._show({ whereText: LumabytePanel._where(reply), placeholder: `Ask about ${reply.app}` });
    this._paintSees(reply.caps);
    this._previous = reply.previous || null;
    this._showThread(reply.messages);
    this._setBusy(!!reply.busy);
    requestAnimationFrame(() => this._show({ entered: true }));
    this._focusInput();
  }

  static _where(reply) {
    if (!reply.title) return reply.app;
    return reply.title.toLowerCase().includes(String(reply.app).toLowerCase()) ? reply.title : `${reply.app}: ${reply.title}`;
  }

  async _refreshCaps() {
    const reply = await window.lumabyte.call('state');
    if (reply && reply.success) this._paintSees(reply.caps);
    this._focusInput();
  }

  _showThread(messages) {
    this._items = [];
    this._live = null;
    this._steps = null;
    if (!messages.length) this._items.push(this._emptyItem());
    else for (const message of messages) this._items.push(this._messageItem(message.role, message.content));
    this._drawItems(true);
  }

  _emptyItem() {
    const previous = this._previous;
    return {
      key: this._key('empty'),
      kind: 'empty',
      title: `Ask about ${this._app || 'this window'}`,
      starts: LumabytePanel.STARTS.map((text, index) => ({ key: `start-${index}`, text, index })),
      resumeShown: !!previous,
      resumeMeta: previous ? `${previous.count} message${previous.count === 1 ? '' : 's'}, ${LumabytePanel._ago(previous.updated)}` : '',
    };
  }

  _messageItem(role, content, { meta = '', error = false } = {}) {
    if (role === 'user') return { key: this._key('user'), kind: 'user', text: String(content || '') };
    return { key: this._key('bot'), kind: 'bot', error, html: LumabytePanel._replyHtml(content, meta), text: String(content || '') };
  }

  static _replyHtml(markdown, meta, streaming = false) {
    return MarkdownRenderer.render(markdown || '', streaming ? { streaming: true } : undefined)
      + (meta ? `<div class="meta">${HtmlEscaper.escape(meta)}</div>` : '');
  }

  _key(kind) {
    this._nextKey += 1;
    return `${kind}-${this._nextKey}`;
  }

  _addMessage(role, content, options) {
    this._items = this._items.filter((item) => item.kind !== 'empty');
    const item = this._messageItem(role, content, options);
    this._items.push(item);
    this._drawItems(true);
    return item;
  }

  _drawItems(forceScroll) {
    const stick = forceScroll || this._atBottom();
    const hasMessages = this._items.some((item) => item.kind !== 'empty');
    this._show({ items: this._items.map((item) => ({ ...item })), hasMessages });
    if (stick) this._scrollDown();
  }

  _atBottom() {
    const log = document.getElementById('log');
    return log.scrollHeight - log.scrollTop - log.clientHeight < LumabytePanel.NEAR_BOTTOM_PX;
  }

  _scrollDown() {
    const log = document.getElementById('log');
    log.scrollTop = log.scrollHeight;
  }

  async _resumeLast() {
    if (this._view.state.busy) return;
    const reply = await window.lumabyte.call('resume');
    if (!reply || !reply.success) return;
    this._previous = reply.previous;
    this._showThread(reply.messages);
    this._focusInput();
  }

  async _newChat() {
    if (this._view.state.busy) return;
    const reply = await window.lumabyte.call('clear');
    if (reply && reply.success) this._previous = reply.previous || null;
    this._showThread([]);
    this._focusInput();
  }

  _setBusy(busy) {
    this._show({ busy });
    this._refreshSend();
  }

  _refreshSend() {
    const state = this._view.state;
    const ready = !!(this._caps && this._caps.ready);
    this._show({ sendDisabled: !state.busy && (!String(state.draft || '').trim() || !ready) });
  }

  static _canDo(caps) {
    const can = [caps.canAct ? 'act in it' : null, caps.canRead ? 'read files' : null].filter(Boolean);
    return can.length ? `, can ${can.join(' and ')}` : '';
  }

  _paintSees(caps) {
    this._caps = caps;
    let text = `Sees the window when you send${LumabytePanel._canDo(caps)}`;
    if (!caps.ready) text = caps.reason || 'Not ready';
    else if (!caps.vision) text = 'Reads the window text only: this model cannot see images';
    const notes = [text];
    if (caps.ready && caps.vision && caps.visionLoads) notes.push('The first look loads the model\'s vision, so it takes longer.');
    if (caps.ready && !caps.canAct && caps.actReason) notes.push(`Cannot act in the window: ${caps.actReason}`);
    this._show({ seesText: text, seesWarn: !caps.ready || !caps.vision, seesTitle: notes.join('\n') });
    this._refreshSend();
  }

  static _seenMeta(seen) {
    if (!seen) return '';
    const what = [seen.screenshot ? 'the window' : null, seen.text ? 'its text' : null].filter(Boolean);
    return what.length ? `Looked at ${what.join(' and ')}` : 'Could not look at the window';
  }

  _submit(event) {
    event.preventDefault();
    if (this._view.state.busy) window.lumabyte.call('stop');
    else this._send(this._view.state.draft);
  }

  _inputKey(event) {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if (!this._view.state.busy) this._send(this._view.state.draft);
  }

  async _send(text) {
    const prompt = String(text || '').trim();
    if (!prompt || this._view.state.busy) return;
    this._show({ draft: '' });
    this._autosize();
    this._addMessage('user', prompt);
    this._setBusy(true);
    this._show({ statusText: 'Looking at the window' });
    const reply = await window.lumabyte.call('send', { text: prompt });
    if (!reply || !reply.success) {
      this._setBusy(false);
      this._show({ statusText: '' });
      this._addMessage('bot', (reply && reply.error) || 'Could not send', { error: true });
    }
  }

  _onEvent(event) {
    if (!event) return;
    if (event.type === 'side') this._show({ side: event.side });
    else if (event.type === 'status') this._onStatus(event);
    else if (event.type === 'reasoning') this._show({ statusText: 'Thinking' });
    else if (event.type === 'step') this._paintStep(event);
    else if (event.type === 'delta') this._onDelta(event);
    else if (event.type === 'done' || event.type === 'error') this._onFinished(event);
  }

  _onStatus(event) {
    this._show({ statusText: event.text });
    if (event.seen) this._seen = event.seen;
  }

  _onDelta(event) {
    this._show({ statusText: '' });
    if (!this._live) this._live = this._addMessage('bot', '');
    this._live.text += event.text;
    this._live.html = LumabytePanel._replyHtml(this._live.text, '', true);
    this._drawItems(false);
  }

  _onFinished(event) {
    const meta = LumabytePanel._seenMeta(this._seen);
    if (event.type === 'error') {
      if (this._live) this._items = this._items.filter((item) => item !== this._live);
      this._addMessage('bot', event.error || 'Something went wrong', { error: true });
    } else if (this._live) {
      this._live.html = LumabytePanel._replyHtml(event.text || this._live.text, meta ? `${meta}${event.aborted ? ', stopped' : ''}` : '');
    } else if (event.text) {
      this._addMessage('bot', event.text, { meta });
    }
    this._live = null;
    this._seen = null;
    this._steps = null;
    this._show({ statusText: '' });
    this._setBusy(false);
    this._drawItems(false);
  }

  _paintStep(event) {
    if (!this._steps) {
      this._steps = { key: this._key('steps'), kind: 'steps', lines: [] };
      this._items.push(this._steps);
    }
    const text = event.state === 'fail' && event.error ? `${event.text}: ${event.error}` : event.text;
    const line = { key: `step-${event.index}`, index: String(event.index), state: event.state, text };
    const at = this._steps.lines.findIndex((existing) => existing.key === line.key);
    if (at >= 0) this._steps.lines[at] = line;
    else this._steps.lines.push(line);
    this._steps = { ...this._steps, lines: this._steps.lines.slice() };
    this._items = this._items.map((item) => (item.key === this._steps.key ? this._steps : item));
    this._drawItems(false);
  }

  _autosize() {
    const input = document.getElementById('input');
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, LumabytePanel.MAX_INPUT_PX)}px`;
    this._refreshSend();
  }

  _focusInput() {
    document.getElementById('input').focus();
  }

  _show(values) {
    this._view.set(values).flush();
  }

  static _ago(at) {
    const min = Math.round((Date.now() - at) / 60000);
    if (!at || min < 1) return 'just now';
    if (min < 60) return `${min} min ago`;
    const hours = Math.round(min / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.round(hours / 24);
    return days === 1 ? 'yesterday' : `${days} days ago`;
  }
}

new LumabytePanel().start();
