# PreviewPageEvents

`core/code-preview/PreviewPageEvents.js`

Follows the previewed page for the Code surface and reports what happens as
plain events ([CodeSurfaceApi](../llm-server/preload/CodeSurfaceApi.md)
`preview.onEvent`):

| webContents event | Reported |
|---|---|
| `console-message` | `{ type: 'console', level, message, url, path, line }`: `level` is `error`, `warning` or `log`; `path` is the file of the folder the line came from, or `''` |
| `did-start-navigation` of the tab's own document | `{ type: 'navigating', url }` (the surface empties its console) |
| `did-start-loading`, `did-stop-loading` | `{ type: 'loading', loading }` |
| `did-stop-loading`, `did-navigate`, `did-navigate-in-page`, `page-title-updated` | `{ type: 'page', url, title }` |
| `did-fail-load` of the tab's own document | a `console` error, `Could not load <url>: <reason>` |
| `render-process-gone` | a `console` error, `The page crashed.` |

An uncaught error reaches the console as Chromium words it
(`Uncaught TypeError: ...`) with the address and line it was thrown at, which
is what links it to a line in the editor. A load the page itself cancelled
(code -3), a jump inside the page and a frame's own navigation are not
reported.

## Methods

- `new PreviewPageEvents({ send, pathFor })`: `send(event)` delivers one
  event; `pathFor(url)` is [PreviewSource](PreviewSource.md) for the folder.
- `watch(webContents)`: starts following; answers the function that stops.
