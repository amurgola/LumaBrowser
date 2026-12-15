import HtmlEscaper from '../../llm-server/ui/js/format/HtmlEscaper.js';
import MarkdownRenderer from '../../llm-server/ui/js/markdown/MarkdownRenderer.js';
import StepLabels from './StepLabels.js';

export default class ReplyStream {
  constructor(message, { onScroll, requestFrame }) {
    this._message = message;
    this._onScroll = onScroll;
    this._requestFrame = requestFrame;
    this._renderQueued = false;
    this._closed = false;
    this._steps = 0;
    this.text = '';
    message.thinking = true;
  }

  append(text) {
    this.text += text;
    this._queueRender();
  }

  rollback(chars) {
    this.text = this.text.slice(0, Math.max(0, this.text.length - chars));
    this._queueRender();
  }

  addStep(tool, params) {
    this._steps += 1;
    this._message.steps.push({ key: `step-${this._steps}`, tool, label: StepLabels.label(tool, params), status: '' });
    this._onScroll();
  }

  finishStep(tool, ok) {
    const step = this._message.steps.find((candidate) => candidate.tool === tool && !candidate.status);
    if (step) step.status = ok === false ? 'fail' : 'done';
  }

  finish({ error, aborted } = {}) {
    this._closed = true;
    this._message.thinking = false;
    if (error) {
      this._message.error = true;
      this._message.html = HtmlEscaper.escape(error);
    } else {
      if (!this.text.trim()) this.text = aborted ? 'Stopped.' : 'Done.';
      this._message.html = MarkdownRenderer.render(this.text);
    }
    for (const step of this._message.steps) {
      if (!step.status) step.status = aborted || error ? 'fail' : 'done';
    }
  }

  abandon() {
    this._closed = true;
  }

  _queueRender() {
    if (this._renderQueued) return;
    this._renderQueued = true;
    this._requestFrame(() => {
      this._renderQueued = false;
      if (this._closed) return;
      this._message.thinking = false;
      this._message.html = MarkdownRenderer.render(this.text, { streaming: true });
      this._onScroll();
    });
  }
}
