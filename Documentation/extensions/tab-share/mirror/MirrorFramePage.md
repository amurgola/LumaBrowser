# MirrorFramePage

`extensions/tab-share/mirror/MirrorFramePage.js`

The document a guest's Live page frame loads (`GET /tab/:token/mirror`, served
by [TabShareWebRouter](../TabShareWebRouter.md)): an empty page holding the
frame script, with response headers that let nothing else run in it. The copy
of the shared page is built inside this document, so these headers, the
viewer page's `sandbox="allow-scripts"` on the frame (no same-origin, so the
frame cannot reach the viewer page or its socket) and
[MirrorNodePolicy](shared/MirrorNodePolicy.md) are the three layers between
the shared page's markup and the guest's browser.

## Methods

- `MirrorFramePage.render({ nonce, script })` -> `{ html, headers }`. The
  nonce is 16 random bytes, new for every response; the script (default
  [ScriptBundle](ScriptBundle.md) `frame()`) is inlined with `</script` and
  `<!--` escaped.

## Headers

- `Content-Security-Policy`: `default-src 'none'`; `script-src` the nonce only
  (no inline handler, `javascript:` address or injected script can run);
  styles, images, fonts and media from anywhere plus `data:` and `blob:` (the
  copy loads them from the shared page's own sites); `base-uri http: https:`
  (the copy's base element); `form-action`, `frame-src`, `object-src`,
  `connect-src` and `worker-src` all `'none'`.
- `Referrer-Policy: no-referrer`: the frame's address holds the share token,
  and the sites the copy loads from must never be sent it.
- `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`.
