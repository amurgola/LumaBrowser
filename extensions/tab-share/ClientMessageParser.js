class ClientMessageParser {
  static MAX_MSG_BYTES = 64 * 1024;
  static MAX_TEXT_CHARS = 2000;
  static MAX_SDP_CHARS = 48 * 1024;
  static MAX_KEY_CHARS = 16;
  static MAX_CANDIDATE_CHARS = 512;
  static MAX_SDP_MID_CHARS = 32;
  static MAX_WHEEL_DELTA = 2000;
  static MIN_VIEW_PX = 240;
  static MAX_VIEW_PX = 4096;

  static MOUSE_KINDS = new Set(['move', 'down', 'up']);
  static RTC_KINDS = new Set(['want', 'answer', 'cand', 'up', 'down']);
  static BUTTONS = new Set(['left', 'right', 'middle']);
  static NAV_ACTIONS = new Set(['back', 'forward', 'reload']);
  static DOM_KINDS = new Set(['want', 'stop']);
  static ELEMENT_POINTER_KINDS = new Set(['move', 'down', 'up', 'click']);
  static SCROLL_EDGES = new Set(['top', 'bottom']);
  static MAX_BOX_INDEX = 100000;
  static MOD_MAP = { ctrl: 'control', control: 'control', shift: 'shift', alt: 'alt', meta: 'meta' };

  static parse(raw) {
    const msg = ClientMessageParser._decode(raw);
    if (!msg) return null;
    const parser = ClientMessageParser._PARSERS.get(msg.t);
    return parser ? parser(msg) : null;
  }

  static _decode(raw) {
    const str = Buffer.isBuffer(raw) ? raw.toString('utf8') : String(raw == null ? '' : raw);
    if (!str || str.length > ClientMessageParser.MAX_MSG_BYTES) return null;
    let msg;
    try { msg = JSON.parse(str); } catch (_) { return null; }
    if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return null;
    return msg;
  }

  static _parsePing() {
    return { t: 'ping' };
  }

  static _parseMouse(msg) {
    if (!ClientMessageParser.MOUSE_KINDS.has(msg.k)) return null;
    const point = ClientMessageParser._point(msg);
    if (!point) return null;
    return { t: 'mouse', k: msg.k, ...point, ...ClientMessageParser._buttonAndCount(msg) };
  }

  static _parseClick(msg) {
    const point = ClientMessageParser._point(msg);
    if (!point) return null;
    return { t: 'click', ...point, ...ClientMessageParser._buttonAndCount(msg) };
  }

  static _parseWheel(msg) {
    const point = ClientMessageParser._point(msg);
    const dx = Number(msg.dx) || 0;
    const dy = Number(msg.dy) || 0;
    if (!point) return null;
    if (!dx && !dy) return null;
    return { t: 'wheel', ...point, dx: ClientMessageParser._boundDelta(dx), dy: ClientMessageParser._boundDelta(dy) };
  }

  static _parseKey(msg) {
    const key = typeof msg.key === 'string' ? msg.key : '';
    if (!key || key.length > ClientMessageParser.MAX_KEY_CHARS) return null;
    return { t: 'key', key, mods: ClientMessageParser._modifiers(msg.mods) };
  }

  static _parseText(msg) {
    const s = typeof msg.s === 'string' ? msg.s : '';
    if (!s) return null;
    return { t: 'text', s: s.slice(0, ClientMessageParser.MAX_TEXT_CHARS) };
  }

  static _parseNav(msg) {
    if (!ClientMessageParser.NAV_ACTIONS.has(msg.a)) return null;
    return { t: 'nav', a: msg.a };
  }

  static _parseSize(msg) {
    if (msg.off === true) return { t: 'size', off: true };
    const w = ClientMessageParser._viewPx(msg.w);
    const h = ClientMessageParser._viewPx(msg.h);
    return w == null || h == null ? null : { t: 'size', w, h };
  }

  static _parseRtc(msg) {
    if (!ClientMessageParser.RTC_KINDS.has(msg.k)) return null;
    const out = { t: 'rtc', k: msg.k };
    if (msg.k === 'answer') {
      if (!ClientMessageParser._validSdp(msg.sdp)) return null;
      out.sdp = msg.sdp;
    }
    if (msg.k === 'cand') {
      const cand = ClientMessageParser._candidate(msg.cand);
      if (!cand) return null;
      out.cand = cand;
    }
    return out;
  }

  static _parseDom(msg) {
    return ClientMessageParser.DOM_KINDS.has(msg.k) ? { t: 'dom', k: msg.k } : null;
  }

  static _parseElement(msg) {
    if (msg.k === 'scroll') return ClientMessageParser._elementScroll(msg.s);
    const id = ClientMessageParser._nodeId(msg.i);
    if (!id) return null;
    if (msg.k === 'set') return ClientMessageParser._elementValue(id, msg.v);
    return ClientMessageParser._elementPointer(id, msg);
  }

  static _elementPointer(id, msg) {
    if (!ClientMessageParser.ELEMENT_POINTER_KINDS.has(msg.k)) return null;
    const fx = ClientMessageParser._clamp01(Number(msg.fx));
    const fy = ClientMessageParser._clamp01(Number(msg.fy));
    if (fx == null || fy == null) return null;
    const ri = Number.isInteger(msg.ri) && msg.ri > 0 ? Math.min(msg.ri, ClientMessageParser.MAX_BOX_INDEX) : 0;
    return { t: 'el', k: msg.k, i: id, ri, fx, fy, ...ClientMessageParser._buttonAndCount(msg) };
  }

  static _elementValue(id, value) {
    if (typeof value !== 'string' || value.length > ClientMessageParser.MAX_TEXT_CHARS) return null;
    return { t: 'el', k: 'set', i: id, v: value };
  }

  static _elementScroll(raw) {
    const spot = ClientMessageParser._scrollSpot(raw);
    return spot ? { t: 'el', k: 'scroll', s: spot } : null;
  }

  static _scrollSpot(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const fraction = (value) => ClientMessageParser._clamp01(Number(value)) || 0;
    const id = ClientMessageParser._nodeId(raw.i);
    if (id) return { i: id, r: fraction(raw.r), q: fraction(raw.q) };
    if (ClientMessageParser.SCROLL_EDGES.has(raw.e)) return { i: 0, e: raw.e };
    const anchor = ClientMessageParser._nodeId(raw.a);
    return anchor ? { i: 0, a: anchor, f: fraction(raw.f) } : { i: 0, r: fraction(raw.r) };
  }

  static _nodeId(value) {
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  }

  static _validSdp(sdp) {
    return typeof sdp === 'string' && !!sdp && sdp.length <= ClientMessageParser.MAX_SDP_CHARS;
  }

  static _candidate(c) {
    if (!c || typeof c !== 'object' || typeof c.candidate !== 'string') return null;
    if (c.candidate.length > ClientMessageParser.MAX_CANDIDATE_CHARS) return null;
    return {
      candidate: c.candidate,
      sdpMid: typeof c.sdpMid === 'string' ? c.sdpMid.slice(0, ClientMessageParser.MAX_SDP_MID_CHARS) : null,
      sdpMLineIndex: Number.isInteger(c.sdpMLineIndex) ? c.sdpMLineIndex : null,
    };
  }

  static _point(msg) {
    const x = ClientMessageParser._clamp01(Number(msg.x));
    const y = ClientMessageParser._clamp01(Number(msg.y));
    return x == null || y == null ? null : { x, y };
  }

  static _buttonAndCount(msg) {
    return { b: ClientMessageParser.BUTTONS.has(msg.b) ? msg.b : 'left', cc: msg.cc === 2 ? 2 : 1 };
  }

  static _modifiers(mods) {
    if (!Array.isArray(mods)) return [];
    const mapped = mods.map((m) => ClientMessageParser.MOD_MAP[String(m).toLowerCase()]).filter(Boolean);
    return [...new Set(mapped)];
  }

  static _boundDelta(d) {
    const max = ClientMessageParser.MAX_WHEEL_DELTA;
    return Math.max(-max, Math.min(max, d));
  }

  static _clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : null;
  }

  static _viewPx(v) {
    const px = Math.round(Number(v));
    if (!Number.isFinite(px) || px <= 0) return null;
    return Math.min(ClientMessageParser.MAX_VIEW_PX, Math.max(ClientMessageParser.MIN_VIEW_PX, px));
  }

  static _PARSERS = new Map([
    ['ping', ClientMessageParser._parsePing],
    ['mouse', ClientMessageParser._parseMouse],
    ['click', ClientMessageParser._parseClick],
    ['wheel', ClientMessageParser._parseWheel],
    ['key', ClientMessageParser._parseKey],
    ['text', ClientMessageParser._parseText],
    ['nav', ClientMessageParser._parseNav],
    ['size', ClientMessageParser._parseSize],
    ['rtc', ClientMessageParser._parseRtc],
    ['dom', ClientMessageParser._parseDom],
    ['el', ClientMessageParser._parseElement],
  ]);
}

module.exports = ClientMessageParser;
