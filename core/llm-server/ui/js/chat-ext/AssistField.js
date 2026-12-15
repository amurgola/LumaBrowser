export default class AssistField {
  static STOP_SAFETY_MS = 1500;
  static FAILED = 'Generation failed.';

  static stripThink(text) {
    return String(text || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/<think>[\s\S]*$/i, '');
  }

  constructor(field, ctx, box) {
    this._field = field;
    this._ctx = ctx;
    this._state = box.state;
    this._write = box.write;
    this._live = null;
  }

  async click() {
    if (this._live) { this._live.abort(); return; }
    if (this._state.busy) return;
    const spec = await this._askSpec();
    if (!spec) return;
    if (typeof spec === 'string') { this._applyDirectText(spec); return; }
    if (!Array.isArray(spec.messages) || !spec.messages.length) return;
    this._dispatch(spec);
  }

  async _askSpec() {
    this._state.busy = true;
    this._setStatus('');
    let spec = null;
    try {
      const { api, model, rootModel, siblingModel } = this._ctx;
      spec = await this._field.assist({
        api, model, rootModel, siblingModel, value: model[this._field.key], setStatus: (m) => this._setStatus(m),
      });
    } catch (e) {
      this._setStatus((e && e.message) || 'failed');
    }
    this._state.busy = false;
    return spec;
  }

  _applyDirectText(text) {
    if (text.trim()) this._write(text.trim());
    this._setStatus('');
  }

  _dispatch(spec) {
    const api = this._ctx.api;
    if (api && api.chat && api.chat.completeStream && typeof api.onChatEvent === 'function') this._runStream(spec);
    else if (api && api.chat && api.chat.complete) this._runOnce(spec);
    else this._setStatus('AI drafting is only available in the desktop app.');
  }

  _runStream(spec) {
    const api = this._ctx.api;
    const run = { requestId: AssistField._requestId(), raw: '', thinkChars: 0, settled: false, off: null };
    run.off = api.onChatEvent((evt) => this._onStreamEvent(run, evt));
    this._state.streaming = true;
    this._live = { abort: () => this._abort(run) };
    Promise.resolve(api.chat.completeStream({ requestId: run.requestId, ...AssistField._request(spec) }))
      .then((r) => { if (r && r.success === false) this._settle(run, run.raw, r.error || AssistField.FAILED); })
      .catch((e) => this._settle(run, run.raw, (e && e.message) || AssistField.FAILED));
  }

  _onStreamEvent(run, evt) {
    if (!evt || evt.requestId !== run.requestId) return;
    const text = (evt.payload && evt.payload.text) || '';
    if (evt.type === 'delta') this._onDelta(run, text);
    else if (evt.type === 'reasoning') this._onReasoning(run, text);
    else if (evt.type === 'done') this._settle(run, text || run.raw);
    else if (evt.type === 'error') this._settle(run, run.raw, (evt.payload && evt.payload.message) || AssistField.FAILED);
  }

  _onDelta(run, text) {
    run.raw += text;
    const shown = AssistField.stripThink(run.raw);
    this._write(shown);
    if (shown) this._setStatus('');
    else if (run.raw) this._setStatus('Reasoning…');
  }

  _onReasoning(run, text) {
    run.thinkChars += text.length;
    if (!AssistField.stripThink(run.raw)) this._setStatus('Reasoning… (' + run.thinkChars + ' chars)');
  }

  _abort(run) {
    try { this._ctx.api.chat.completeAbort(run.requestId); } catch (_) {}
    setTimeout(() => this._settle(run, run.raw), AssistField.STOP_SAFETY_MS);
  }

  _settle(run, finalText, errMsg) {
    if (run.settled) return;
    run.settled = true;
    this._live = null;
    try { if (run.off) run.off(); } catch (_) {}
    const out = this._clean(finalText);
    if (out) this._write(out);
    this._state.streaming = false;
    this._setStatus(errMsg || '');
  }

  async _runOnce(spec) {
    this._state.busy = true;
    this._state.streaming = true;
    try {
      const r = await this._ctx.api.chat.complete(AssistField._request(spec));
      this._applyOnceResult(r);
    } catch (e) {
      this._setStatus((e && e.message) || AssistField.FAILED);
    }
    this._state.streaming = false;
    this._state.busy = false;
  }

  _applyOnceResult(r) {
    if (!(r && r.success && r.text)) { this._setStatus((r && r.error) || AssistField.FAILED); return; }
    const out = this._clean(r.text);
    if (out) this._write(out);
    this._setStatus('');
  }

  _setStatus(message) {
    this._state.status = message == null ? '' : String(message);
  }

  _clean(text) {
    return typeof this._field.assistClean === 'function' ? this._field.assistClean(text) : AssistField.stripThink(text).trim();
  }

  static _request(spec) {
    return {
      messages: spec.messages,
      temperature: spec.temperature,
      modelRef: spec.modelRef,
      timeoutMs: spec.timeoutMs,
      noThink: spec.noThink,
    };
  }

  static _requestId() {
    return 'assist-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }
}
