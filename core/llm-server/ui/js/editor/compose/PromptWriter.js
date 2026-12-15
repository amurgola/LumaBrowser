import EditorFeature from '../EditorFeature.js';
import EditorStatus from '../EditorStatus.js';

export default class PromptWriter extends EditorFeature {
  static ID = 'prompt';
  static TOOL = 'compose';

  attach(editor) {
    super.attach(editor);
    this._request = null;
  }

  detach() {
    this.stop();
  }

  isBusy() {
    return this.isWorking();
  }

  isOffered() {
    return this.editor.offers(PromptWriter.TOOL);
  }

  isWorking() {
    return !!this._request;
  }

  stop() {
    if (!this._request) return;
    this._request.abort();
    this._finish();
  }

  async write(trigger) {
    const { editor } = this;
    const value = editor.surface.text;
    const prompt = value.slice(trigger.start, trigger.end);
    const args = { instruction: trigger.query.trim(), before: value.slice(0, trigger.start), after: value.slice(trigger.end) };
    const request = new AbortController();
    this._request = request;
    editor.surface.setReadOnly(true);
    editor.host.classList.add('is-working', 'pe-writing');
    editor.lock(EditorStatus.WRITING);
    try {
      const result = (await editor.runTool(PromptWriter.TOOL, args, request.signal)) || {};
      if (this._request !== request) return;
      this._finish();
      if (result.error) { editor.status(EditorStatus.WRITE_FAILED, result.error); return; }
      if (result.text && editor.surface.text.slice(trigger.start, trigger.end) === prompt) {
        editor.replace(trigger.start, trigger.end, result.text, { source: 'compose', label: `Wrote from @${args.instruction}` });
      }
      editor.status(EditorStatus.IDLE);
    } catch (error) {
      if (this._request !== request) return;
      this._finish();
      editor.status(EditorStatus.WRITE_FAILED, error.message);
    }
  }

  _finish() {
    this._request = null;
    this.editor.surface.setReadOnly(false);
    this.editor.host.classList.remove('is-working', 'pe-writing');
  }
}
