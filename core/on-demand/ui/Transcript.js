import HtmlEscaper from '../../llm-server/ui/js/format/HtmlEscaper.js';
import MarkdownRenderer from '../../llm-server/ui/js/markdown/MarkdownRenderer.js';

export default class Transcript {
  static EXAMPLES = ['What is this page about?', 'Click the first headline', 'Scroll to the bottom', 'Find the search box'];
  static LISTENING = 'Listening' + String.fromCharCode(0x2026);

  static TEMPLATES = {
    odMessage: '<div class="od-msg user" res-prop="text"></div>',
    'odMessage:live': '<div class="od-msg user live" res-prop="text"></div>',
    'odMessage:assistant': '<div class="od-msg assistant" res-style="error ? \'error\' : \'\'">'
      + '<div class="od-steps" res-prop="steps" res-use="odStep" res-attr="{ hidden: !steps.length }"></div>'
      + '<span class="od-thinking" res-display="thinking">Thinking</span>'
      + '<div class="od-body" res-prop="html" res-html></div></div>',
    'odMessage:empty': '<div class="od-empty"><strong>Talk to this page</strong>Ask about it, or tell me what to do here.'
      + '<div res-prop="examples" res-use="odExample"></div></div>',
    odExample: '<span class="od-ex" res-prop="text" res-onclick="res.example" res-attr="{ \'data-ex\': text }"></span>',
    odStep: '<div class="od-step" res-prop="label" res-style="status" res-attr="{ \'data-tool\': tool }"></div>',
  };

  constructor(view, logEl) {
    this._view = view;
    this._log = logEl;
    this._live = null;
    this._count = 0;
  }

  scrollBottom() {
    this._view.settled().then(() => { this._log.scrollTop = this._log.scrollHeight; });
  }

  clear() {
    this._live = null;
    this._view.state.messages = [this._entry('empty', {
      examples: Transcript.EXAMPLES.map((text, index) => ({ key: `ex-${index}`, text })),
    })];
  }

  addUser(text) {
    this._dropEmpty();
    this._dropLive();
    this._push(this._entry('user', { text }));
    this.scrollBottom();
  }

  addAssistant(html, { error = false, thinking = false } = {}) {
    this._dropEmpty();
    const message = this._push(this._entry('assistant', { html, error, thinking }));
    this.scrollBottom();
    return message;
  }

  showPartial(text) {
    if (text == null) { this._dropLive(); return; }
    this._dropEmpty();
    if (!this._live) this._live = this._push(this._entry('live', {}));
    this._live.text = text || Transcript.LISTENING;
    this.scrollBottom();
  }

  restore(rows) {
    if (!Array.isArray(rows) || !rows.length) { this.clear(); return; }
    this._live = null;
    this._view.state.messages = rows.map((row) => (row.role === 'user'
      ? this._entry('user', { text: row.content })
      : this._entry('assistant', Transcript._storedReply(row))));
    this.scrollBottom();
  }

  static _storedReply(row) {
    return row.error ? { html: HtmlEscaper.escape(row.error), error: true } : { html: MarkdownRenderer.render(row.content) };
  }

  _entry(role, values) {
    this._count += 1;
    return { key: `m${this._count}`, role, text: '', html: '', error: false, thinking: false, steps: [], examples: [], ...values };
  }

  _push(entry) {
    const messages = this._view.state.messages;
    messages.push(entry);
    return messages[messages.length - 1];
  }

  _dropEmpty() {
    this._remove((message) => message.role === 'empty');
  }

  _dropLive() {
    if (!this._live) return;
    const live = this._live;
    this._live = null;
    this._remove((message) => message.key === live.key);
  }

  _remove(matches) {
    const messages = this._view.state.messages;
    const index = messages.findIndex(matches);
    if (index >= 0) messages.splice(index, 1);
  }
}
