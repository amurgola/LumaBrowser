# ErrorPage

`core/browser/ui/error-page/ErrorPage.js` (page: `core/browser/tab-view/error.html`, started by `entry.js`)

The page a tab shows when a navigation fails or its renderer crashes (see
[TabErrorPage](../../tab-view/TabErrorPage.md)). Styles live in `error-page.css`; `error.html` links the shared
`core/llm-server/ui/css/tokens.css` first, so the page has no palette of its own. It loads the shared
`core/llm-server/ui/resonant.js` before the module entry, and its card carries the `res-*` bindings of the
view (`title`, `message`, `url`, `hints` drawn with the `hint` template, `codeLine`, Reload and Go back).

## Methods

- `new ErrorPage(win, doc)`, `start()`: mounts a [ResonantView](../../../llm-server/ui/js/resonant/ResonantView.md)
  on the body with the wording from [NetErrorText](NetErrorText.md); Reload goes to the failed URL (or reloads),
  Go back goes back. `settled()`: a promise for the moment the wording is drawn.
- `ErrorPage.parse(search)` -> `{ code, url, desc, host }`;
  `ErrorPage.wording(failure)` -> the view's variables;
  `ErrorPage.codeLine(desc, code)` ("desc (code)", or "" without desc).

Globals: `window.location`, `window.history`.
