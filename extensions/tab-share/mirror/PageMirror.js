const ScriptBundle = require('./ScriptBundle');

class PageMirror {
  static WORLD_ID = 1100;
  static GLOBAL = '__lumaTabMirror';
  static ABSENT = '__absent';
  static POLL_MS = 100;
  static STALE_BYTES = 4 * 1024 * 1024;
  static CAUGHT_UP_BYTES = 64 * 1024;
  static REVEALING = new Set(['down', 'click']);

  constructor({ getWebContents, onEnded, log, source } = {}) {
    this._getWebContents = getWebContents || (() => null);
    this._onEnded = onEnded || (() => {});
    this._log = log || (() => {});
    this._source = source || null;
    this._viewers = new Map();
    this._timer = null;
    this._polling = false;
    this._failStreak = 0;
  }

  get viewerCount() {
    return this._viewers.size;
  }

  add(viewer) {
    this._viewers.set(viewer, { synced: false });
    this._schedule(0);
  }

  remove(viewer) {
    this._viewers.delete(viewer);
    if (!this._viewers.size) this._stopLoop();
  }

  destroy() {
    this._viewers.clear();
    this._stopLoop();
  }

  async syncOnce() {
    const wc = this._getWebContents();
    if (!wc) return this._endAll();
    const waiting = this._waitingViewers();
    const following = this._followingViewers();
    const result = await this._call(wc, 'sync', { snapshot: waiting.length > 0 });
    if (result === PageMirror.ABSENT) return this._startOver(wc);
    if (!result) return undefined;
    if (result.ops) PageMirror._send(following, 'ops', result.ops);
    if (result.snap) this._sendSnapshot(waiting, result.snap);
    return undefined;
  }

  async resolvePointer(msg) {
    const at = await this._ask('locate', { i: msg.i, ri: msg.ri, fx: msg.fx, fy: msg.fy, reveal: PageMirror.REVEALING.has(msg.k) });
    if (!at || (!at.inside && msg.k !== 'up')) return null;
    const point = { x: PageMirror._clamp01(at.x), y: PageMirror._clamp01(at.y), b: msg.b, cc: msg.cc };
    return msg.k === 'click' ? { t: 'click', ...point } : { t: 'mouse', k: msg.k, ...point };
  }

  scroll(spot) {
    return this._ask('scroll', spot);
  }

  setValue({ i, v }) {
    return this._ask('setValue', { i, v });
  }


  _followingViewers() {
    const following = [];
    for (const [viewer, state] of this._viewers) {
      if (!state.synced) continue;
      if (viewer.backlogBytes() > PageMirror.STALE_BYTES) state.synced = false;
      else following.push(viewer);
    }
    return following;
  }

  _waitingViewers() {
    return [...this._viewers].filter(([viewer, state]) => !state.synced && viewer.backlogBytes() <= PageMirror.CAUGHT_UP_BYTES).map(([viewer]) => viewer);
  }

  _sendSnapshot(viewers, json) {
    PageMirror._send(viewers, 'snap', json);
    for (const viewer of viewers) {
      const state = this._viewers.get(viewer);
      if (state) state.synced = true;
    }
  }

  static _send(viewers, kind, json) {
    const text = `{"t":"dom","k":"${kind}","d":${json}}`;
    for (const viewer of viewers) viewer.sendText(text);
  }

  _endAll() {
    const viewers = [...this._viewers.keys()];
    this._viewers.clear();
    this._stopLoop();
    for (const viewer of viewers) {
      viewer.sendJson({ t: 'dom', k: 'off' });
      this._onEnded(viewer);
    }
  }


  async _startOver(wc) {
    for (const state of this._viewers.values()) state.synced = false;
    await wc.executeJavaScriptInIsolatedWorld(PageMirror.WORLD_ID, [{ code: this._pageSource() }]);
  }

  _pageSource() {
    if (!this._source) this._source = ScriptBundle.page();
    return this._source;
  }

  async _ask(method, argument) {
    const wc = this._getWebContents();
    if (!wc) return null;
    try {
      const result = await this._call(wc, method, argument);
      return result === PageMirror.ABSENT ? null : result;
    } catch (_) {
      return null;
    }
  }

  _call(wc, method, argument) {
    const target = `globalThis.${PageMirror.GLOBAL}`;
    const code = `${target} ? ${target}.${method}(${JSON.stringify(argument)}) : '${PageMirror.ABSENT}'`;
    return wc.executeJavaScriptInIsolatedWorld(PageMirror.WORLD_ID, [{ code }]);
  }


  _schedule(delay = PageMirror.POLL_MS) {
    if (this._timer || !this._viewers.size) return;
    this._timer = setTimeout(() => this._tick(), delay);
    if (this._timer.unref) this._timer.unref();
  }

  _stopLoop() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
  }

  async _tick() {
    this._timer = null;
    if (this._polling || !this._viewers.size) return;
    this._polling = true;
    try {
      await this.syncOnce();
      this._failStreak = 0;
    } catch (err) {
      if (++this._failStreak === 1) this._log(`live page poll failed: ${err && err.message}`);
    } finally {
      this._polling = false;
      this._schedule();
    }
  }

  static _clamp01(value) {
    return Math.min(1, Math.max(0, Number(value) || 0));
  }
}

module.exports = PageMirror;
