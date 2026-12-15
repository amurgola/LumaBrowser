# ArtifactPanel

`core/llm-server/ui/js/chat/panel/ArtifactPanel.js`

The artifact side panel docked right of the chat: a sandboxed iframe and the
Monaco editor, laid out per type (`data-layout` `iframe`, `monaco`, or `split`
for HTML source over its live preview). The panel is a ResonantView on
`els.panel` (the resize handle, the header, and the body with `data-layout`);
the header (title, building badge, mark an area, share, download, pop out,
theater, close) is state (`headTitle`, `building`, `markShown`, `shareShown`,
`shareEnabled`, `shareIcon`, `shareTitle`, `downloadEnabled`, `popEnabled`, `theater`, `layout`;
the share button's face is flashed by [ShareLinks](../common/ShareLinks.md)); the brush (`.cm-ap-mark`) shows only for a loaded
image artifact and opens the region editor on it (`ctx.regions.markArtifact`).

Images and videos open in the [MediaViewer](media/MediaViewer.md)
(`data-layout="media"`: zoom, pan, filmstrip over the conversation's media,
details), which drives the header as it moves between items. A
[PanelResizer](PanelResizer.md) handle on the left edge sets the width; the
theater button (or F while media shows) gives the panel the whole stage and
Escape (before the chat's own Escape) steps back. Closing leaves theater.

## Methods

- `build()`.
- `open(artifact)`: image and video in the viewer, audio in the frame, all
  from the [MediaArtifactCache](MediaArtifactCache.md); code read-only in the editor with
  its stored language (else the title's extension); HTML as the split view (the
  served URL previews, the source becomes editable once loaded); svg and
  markdown from the served URL with a cache-busting query. Late answers for an
  artifact no longer shown are dropped. Each open is recorded among the search
  palette's recent places (`api.palette.record`, keyed by the chain's root id,
  with the conversation title as subtitle; best effort).
- `stream(partial)`: code into the editor, HTML into editor and preview (read
  only while streaming), anything else into the frame (svg rendered, others as
  escaped text).
- `openWorkspaceFile(relPath)`: a tool card's "view file"; beside the Code
  surface the real editor opens it, else a read-only view of
  `api.chat.readWorkspaceFile` starting at the top.
- `close()`, `setOpen(on)` (root `cm-has-panel`, body `cm-panel-open`),
  `setLayout(layout)`, `title(title, type, building)` (also syncs the share
  button: shown while the web backend runs, enabled for a saved artifact),
  `clearBuilding()`, `toggleTheater()`.
