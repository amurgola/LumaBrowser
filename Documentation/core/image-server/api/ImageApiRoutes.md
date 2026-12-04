# ImageApiRoutes

`core/image-server/api/ImageApiRoutes.js`

REST controller for `/api/image`, mounted by `app/browser/CoreMcpTools.js`
behind the gateway's `/api` guards. Routes only; the work is
[ImageApiService](ImageApiService.md)'s.

- `GET /models`: the models listing.
- `POST /generate`: body as `image_generate`'s arguments.
- `POST /edit`: body as `image_edit`'s arguments.

Replies in the browser API's `ApiResponse` envelope: `{ success: true, data:
{ tool, model, images: [{ base64, mime, width, height, seed }], settings, ms,
notes, saved, mode? }, timestamp }`, or `{ success: false, error, timestamp }`
with the service's status (400, 409, 499, 502, 503, 504). A client that
disconnects aborts its render (`ClientAbortSignal`).
