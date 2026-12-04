# ImageRenderCall

`core/image-server/api/ImageRenderCall.js`

One render on the shared ImageRouter for an outside caller
([ImageApiService](ImageApiService.md)): waits within a deadline, stops the
render when the deadline passes or the caller's `AbortSignal` fires, and words
a failure as the chat tools do (`MediaRenderOutcome`, with the sd-server log
tail).

## Methods

- `run({ router, request, tool, deadline, signal, now })` (static): resolves
  `{ result, ms }` or `{ error, status }`, never rejects. A deadline already
  passed or a signal already aborted never starts the render. On a stop the
  router is aborted only while this call's render is still pending, and the
  call answers at once (a slot still loading its model notices the abort only
  when the load ends; `ImageRouter` then ends the request before it renders).
- `STATUS`: `timeout` 504, `cancelled` 499, `preempted` 409 (another request,
  such as the in-app chat or Image Setup, took the image server: only one
  render runs at a time), `failed` 502.
