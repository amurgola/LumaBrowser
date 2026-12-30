const DesktopKeys = require('../../../core/desktop/DesktopKeys');
const StreamPageScripts = require('./StreamPageScripts');

class StreamPage {
  static CONNECT_MS = 45000;
  static POLL_MS = 300;
  static BLANK_MS = 5000;
  static WHEEL_NOTCH = 120;
  static BUTTONS = { left: 0, middle: 1, right: 2 };
  static DIRECTIONS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  static NOT_STREAMING = 'The stream shows no picture yet.';
  static PNG_PREFIX = 'data:image/png;base64,';

  constructor({ browser, connectMs = StreamPage.CONNECT_MS, pollMs = StreamPage.POLL_MS, blankMs = StreamPage.BLANK_MS }) {
    this._browser = browser;
    this._connectMs = connectMs;
    this._pollMs = pollMs;
    this._blankMs = blankMs;
    this._waiting = new Map();
  }

  status(tabId) {
    return this._run(tabId, StreamPageScripts.STATUS);
  }

  waitUntilStreaming(tabId) {
    if (!this._waiting.has(tabId)) {
      this._waiting.set(tabId, this._untilStreaming(tabId).finally(() => this._waiting.delete(tabId)));
    }
    return this._waiting.get(tabId);
  }

  async _untilStreaming(tabId) {
    const deadline = Date.now() + this._connectMs;
    let last = { notice: '' };
    let blankSince = null;
    while (Date.now() < deadline) {
      last = await this.status(tabId).catch(() => last);
      if (last.streaming) return { width: last.width, height: last.height };
      blankSince = last.connected ? (blankSince || Date.now()) : null;
      if (blankSince && Date.now() - blankSince >= this._blankMs) {
        blankSince = null;
        await this._browser.refresh(tabId);
      }
      await new Promise((resolve) => setTimeout(resolve, this._pollMs));
    }
    throw new Error(`The stream did not start. ${last.notice || StreamPage.NOT_STREAMING}`.trim());
  }

  async frame(tabId) {
    const frame = StreamPage._streaming(await this._run(tabId, StreamPageScripts.FRAME));
    return { png: Buffer.from(frame.dataUrl.slice(StreamPage.PNG_PREFIX.length), 'base64'), width: frame.width, height: frame.height };
  }

  async click(tabId, { x, y, button = 'left', double = false }) {
    if (!(button in StreamPage.BUTTONS)) throw new Error(`Unknown button "${button}". Use left, middle or right.`);
    const point = StreamPage._point(x, y);
    const landed = await this._run(tabId, StreamPageScripts.CLICK, { ...point, button: StreamPage.BUTTONS[button], count: double ? 2 : 1 });
    StreamPage._onPicture(landed, point);
  }

  async scroll(tabId, { x, y, direction = 'down', amount = 3 }) {
    const step = StreamPage.DIRECTIONS[direction];
    if (!step) throw new Error(`Unknown direction "${direction}". Use up, down, left or right.`);
    const point = StreamPage._point(x, y);
    const units = Math.max(1, Math.round(Number(amount) || 1)) * StreamPage.WHEEL_NOTCH;
    const landed = await this._run(tabId, StreamPageScripts.SCROLL, { ...point, deltaX: step[0] * units, deltaY: step[1] * units });
    StreamPage._onPicture(landed, point);
  }

  async type(tabId, text, { submit = false } = {}) {
    StreamPage._streaming(await this._run(tabId, StreamPageScripts.TYPE, { text: String(text) }));
    if (submit) await this.pressKeys(tabId, 'enter');
  }

  async pressKeys(tabId, combo) {
    const events = DesktopKeys.comboEvents(combo).map(({ vk, up }) => ({ vk, up }));
    StreamPage._streaming(await this._run(tabId, StreamPageScripts.KEYS, { events }));
  }

  async _run(tabId, script, args) {
    const reply = await this._browser.executeJs(tabId, StreamPageScripts.call(script, args));
    if (!reply || reply.success === false) throw new Error((reply && reply.error) || 'The stream tab did not answer.');
    return reply.data ? reply.data.result : undefined;
  }

  static _point(x, y) {
    const point = { x: StreamPage._pixel(x), y: StreamPage._pixel(y) };
    if (point.x == null || point.y == null) throw new Error('x and y must be numbers: pixels of the screenshot.');
    return point;
  }

  static _pixel(value) {
    const isWritten = typeof value === 'string' && value.trim() !== '';
    if (typeof value !== 'number' && !isWritten) return null;
    return Number.isFinite(Number(value)) ? Math.round(Number(value)) : null;
  }

  static _streaming(result) {
    if (result == null) throw new Error(StreamPage.NOT_STREAMING);
    return result;
  }

  static _onPicture(landed, point) {
    if (StreamPage._streaming(landed) === false) throw new Error(`The point ${point.x},${point.y} is off the screen. Take a screenshot for its size.`);
  }
}

module.exports = StreamPage;
