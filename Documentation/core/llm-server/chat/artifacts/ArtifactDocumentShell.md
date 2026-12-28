# ArtifactDocumentShell

`core/llm-server/chat/artifacts/ArtifactDocumentShell.js`

The standalone document chrome every authored artifact document is wrapped in.

## Methods

- `ArtifactDocumentShell.wrap(title, bodyHtml, { pinDark }?)`: a full
  `<!DOCTYPE html>` page. `title` must already be escaped; `bodyHtml` is
  inserted as is. `pinDark` sets `data-theme="dark"`, which keeps the dark
  palette whatever the viewer's device prefers.
- `ArtifactDocumentShell.PALETTE_CSS`: the `--art-*` colours in both themes.
- `ArtifactDocumentShell.SCROLLBAR_CSS`: the scrollbar rules.

## Why

The LumaBrowser palette, system fonts, and styling for tables, code, quotes and
media, so a fragment still looks intentional. The page follows
`prefers-color-scheme`. The light theme only changes the values of the `--art-*`
variables: a light rule per element would be more specific and would outrank
the model's own styles.

A document written to disk before the light theme existed keeps its dark page
until its artifact is saved again.

Artifact documents load inside the chat's side-panel iframe, which does not
inherit the LLM tab's scrollbar rules, so each document carries the app's
subdued 15%-opacity accent scrollbar itself. Keep it in sync with
`PANEL_SCROLLBAR_CSS` in `core/llm-server/ui/js/chat-mode.js`. A model's own
full html document is not wrapped (the panel injects the style at load time).
