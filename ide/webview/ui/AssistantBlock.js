import MarkdownRenderer from '../../../core/llm-server/ui/js/markdown/MarkdownRenderer.js';
import CodeDecorator from './CodeDecorator.js';

export default class AssistantBlock {
  constructor(transcript, host) {
    this._transcript = transcript;
    this._host = host;
    this._text = '';
    this._queued = false;
    this._sealed = false;
    this._row = transcript.push({ kind: 'asst', html: '' });
  }

  get text() {
    return this._text;
  }

  set text(value) {
    this._text = value;
    if (this._queued) return;
    this._queued = true;
    requestAnimationFrame(() => this._paint());
  }

  seal() {
    this._sealed = true;
    if (!this._text.trim()) { this._transcript.remove(this._row); return; }
    this._transcript.answered(this._text);
    this._paint();
  }

  _paint() {
    this._queued = false;
    this._row.html = MarkdownRenderer.render(this._text, { streaming: !this._sealed });
    const node = this._transcript.elementOf(this._row);
    if (node) CodeDecorator.decorate(node, this._host);
    this._transcript.autoscroll();
  }
}
