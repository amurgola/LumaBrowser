# PreviewServer

`core/code-preview/PreviewServer.js`

Serves one project folder to its preview tab over HTTP, on `127.0.0.1` only,
on a free port of its own (`express.static`).

## Methods

- `new PreviewServer(root, { createApp = express })`.
- `start()`: listens on a free port and answers the origin
  (`http://127.0.0.1:41873`); a second call answers the same origin.
- `stop()`: closes the server and its open connections; safe to call twice.
- `origin` (empty while stopped), `root`.

A folder address answers its `index.html`. Nothing is cached
(`Cache-Control: no-store`, no ETag), so a save shows on the next load.
Dotfiles (`.env`, `.git`) are not served.

## Why

- **A server, not `file://`.** ES modules, `fetch` and root-relative links
  (`/src/app.js`) do not work from a file address.
- **A port of its own per preview.** The folder is served at the root of an
  origin, so root-relative links resolve, and the project's scripts share no
  origin with the app's own local API.
