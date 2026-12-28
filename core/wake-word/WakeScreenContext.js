class WakeScreenContext {
  static LOOKUP_TIMEOUT_MS = 1500;
  static _frontWindow = null;

  static useFrontWindow(lookup) {
    WakeScreenContext._frontWindow = typeof lookup === 'function' ? lookup : null;
  }

  static _screenshot = null;

  static useScreenshot(capture) {
    WakeScreenContext._screenshot = typeof capture === 'function' ? capture : null;
  }

  static canCapture() {
    return !!WakeScreenContext._screenshot;
  }

  static async capture() {
    try {
      const shot = WakeScreenContext._screenshot ? await WakeScreenContext._screenshot() : null;
      return shot && shot.png ? shot : null;
    } catch (_) {
      return null;
    }
  }

  constructor({ lumaInFront = () => false, activeTab = () => null, timeoutMs = WakeScreenContext.LOOKUP_TIMEOUT_MS } = {}) {
    this._lumaInFront = lumaInFront;
    this._activeTab = activeTab;
    this._timeoutMs = timeoutMs;
  }

  async read() {
    if (WakeScreenContext._safe(this._lumaInFront, false)) return { window: null, tab: WakeScreenContext._safe(this._activeTab, null) };
    return { window: await this._readFrontWindow(), tab: null };
  }

  async _readFrontWindow() {
    const lookup = WakeScreenContext._frontWindow;
    if (!lookup) return null;
    let timer = null;
    const late = new Promise((resolve) => { timer = setTimeout(() => resolve(null), this._timeoutMs); });
    try {
      const found = await Promise.race([Promise.resolve().then(() => lookup()), late]);
      return found && found.title ? { title: String(found.title), app: found.app ? String(found.app) : '' } : null;
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  static _safe(fn, fallback) {
    try {
      return fn();
    } catch (_) {
      return fallback;
    }
  }
}

module.exports = WakeScreenContext;
