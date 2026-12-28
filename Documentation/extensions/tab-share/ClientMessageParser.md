# ClientMessageParser

`extensions/tab-share/ClientMessageParser.js`

Parses and sanitises one raw message from a tab viewer's WebSocket. This is
the boundary between an anonymous guest and the shared tab: anything
malformed, oversized or unknown is dropped (null).

## Methods

- `ClientMessageParser.parse(raw)` (string or Buffer) returns a normalised
  message or null. Accepted shapes:
  - `{ t:'mouse', k:'move'|'down'|'up', x, y, b?, cc? }`, `{ t:'click', x, y, b?, cc? }`:
    x, y clamped to 0..1 (non-numeric rejects); `b` in left/right/middle else
    left; `cc` 2 or 1.
  - `{ t:'wheel', x, y, dx, dy }`: needs a non-zero delta; each clamped to +-2000.
  - `{ t:'key', key, mods? }`: key 1 to 16 chars; mods mapped (ctrl/control,
    shift, alt, meta), unknown dropped, de-duplicated.
  - `{ t:'text', s }`: non-empty, cut to 2000 chars.
  - `{ t:'nav', a:'back'|'forward'|'reload' }`, `{ t:'ping' }`.
  - `{ t:'size', w, h }`: the guest asks for the tab at its viewing area's size
    (CSS px). Rounded to whole pixels and clamped to `MIN_VIEW_PX` (240) ..
    `MAX_VIEW_PX` (4096); missing, zero, negative or non-numeric rejects.
    `{ t:'size', off:true }` (exactly `true`) gives the tab its own size back.
  - `{ t:'rtc', k:'want'|'answer'|'cand'|'up'|'down' }`: an answer needs an
    SDP of at most 48 KB; a candidate needs a `candidate` string of at most
    512 chars (`sdpMid` cut to 32, `sdpMLineIndex` integer or null).
  - `{ t:'dom', k:'want'|'stop' }`: join or leave the Live page feed.
  - `{ t:'el', k:'move'|'down'|'up'|'click', i, ri, fx, fy, b?, cc? }`: a
    pointer at a spot inside node `i`. `i` must be a positive safe integer;
    `fx`, `fy` clamped to 0..1 (non-numeric rejects); `ri` (which of the
    element's boxes) a non-negative integer capped at `MAX_BOX_INDEX`.
  - `{ t:'el', k:'set', i, v }`: the value chosen in a dropdown or picker, a
    string of at most 2000 chars.
  - `{ t:'el', k:'scroll', s }`: the guest's copy was scrolled to spot `s`,
    rebuilt field by field: `{ i, r, q }` for an element scroller, or for the
    window `{ i: 0, e: 'top'|'bottom' }`, `{ i: 0, a, f }` or `{ i: 0, r }`
    (fractions clamped to 0..1).
- Limits are statics: `MAX_MSG_BYTES` (64 KB), `MAX_TEXT_CHARS`,
  `MAX_SDP_CHARS`, `MAX_KEY_CHARS`, `MAX_CANDIDATE_CHARS`, `MAX_SDP_MID_CHARS`,
  `MAX_WHEEL_DELTA`, `MIN_VIEW_PX`, `MAX_VIEW_PX`, `MAX_BOX_INDEX`.
