const MediaProgressSink = require('../../llm-server/chat/bridge/tools/media/MediaProgressSink');
const MediaRenderOutcome = require('../../llm-server/chat/bridge/tools/media/MediaRenderOutcome');

class ImageRenderCall {
  static TIMEOUT = 'timeout';
  static CANCELLED = 'cancelled';

  static STATUS = Object.freeze({ timeout: 504, cancelled: 499, preempted: 409, failed: 502 });

  static run({ router, request, tool, deadline, signal = null, now = Date.now }) {
    return new ImageRenderCall({ router, request, tool, deadline, signal, now })._run();
  }

  constructor({ router, request, tool, deadline, signal, now }) {
    this._router = router;
    this._request = request;
    this._tool = tool;
    this._deadline = deadline;
    this._signal = signal;
    this._now = now;
    this._stopReason = null;
    this._settled = false;
  }

  async _run() {
    if (this._signal && this._signal.aborted) return this._stopped(ImageRenderCall.CANCELLED);
    const remaining = this._deadline - this._now();
    if (remaining <= 0) return this._stopped(ImageRenderCall.TIMEOUT);
    const sink = new MediaProgressSink({ tool: this._tool, hooks: {} });
    const startedAt = this._now();
    const result = await this._renderWithin(remaining, sink);
    if (this._stopReason) return this._stopped(this._stopReason);
    const failure = MediaRenderOutcome.failureOf(result, sink, null, this._tool, MediaRenderOutcome.images(this._tool));
    if (failure) return { error: ImageRenderCall._failureText(failure.error, result), status: ImageRenderCall._failureStatus(result) };
    return { result, ms: this._now() - startedAt };
  }

  async _renderWithin(remaining, sink) {
    const stopped = new Promise((resolve) => { this._onStopped = resolve; });
    const timer = setTimeout(() => this._stop(ImageRenderCall.TIMEOUT), remaining);
    const onAbort = () => this._stop(ImageRenderCall.CANCELLED);
    if (this._signal) this._signal.addEventListener('abort', onAbort, { once: true });
    try {
      return await Promise.race([this._render(sink), stopped]);
    } finally {
      clearTimeout(timer);
      if (this._signal) this._signal.removeEventListener('abort', onAbort);
    }
  }

  async _render(sink) {
    try {
      return await this._router.generate({ ...this._request, send: sink.send });
    } catch (err) {
      return { success: false, error: `${this._tool} failed: ${err.message}` };
    } finally {
      this._settled = true;
    }
  }

  _stop(reason) {
    if (this._settled || this._stopReason) return;
    this._stopReason = reason;
    this._router.abort();
    this._onStopped(null);
  }

  _stopped(reason) {
    if (reason === ImageRenderCall.CANCELLED) return { error: `${this._tool} was cancelled by the caller.`, status: ImageRenderCall.STATUS.cancelled };
    return {
      error: `${this._tool} did not finish in time and was stopped. A first render loads the model, which can take minutes; `
        + 'try again (the model stays loaded for a while) or pass a larger timeoutSeconds.',
      status: ImageRenderCall.STATUS.timeout,
    };
  }

  static _failureText(error, result) {
    if (!(result && result.aborted)) return error;
    return `${error}: another image request took the image server (only one render runs at a time). Try again.`;
  }

  static _failureStatus(result) {
    return result && result.aborted ? ImageRenderCall.STATUS.preempted : ImageRenderCall.STATUS.failed;
  }
}

module.exports = ImageRenderCall;
