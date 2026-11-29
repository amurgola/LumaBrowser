# LiteArtifactCards

`extensions/ai-chat/ui/lite-panel/LiteArtifactCards.js`

The side panel's artifact cards. The panel draws no thumbnails (the LLM tab is the
full-fidelity surface); an artifact is one step line, `image: A red fox in the snow`,
that opens it in a browser tab through the panel's api (`artifact.open`, the
`core.llmServer.artifact.open` handler that writes the artifact's file and opens a tab
on it).

## Methods

- `LiteArtifactCards.line(artifact, api)`: `{ id, title, type }` as a
  `button.ai-msg-step.success.ai-lite-artifact` with `data-artifact-id`; without an id, a
  plain line. Used for an artifact the reply made directly (in the run group, by
  [LiteThreadView](LiteThreadView.md)) and in the boxes below.
- `LiteArtifactCards.addAfter(anchor, artifacts, api)` -> how many were added: the
  artifacts not in it yet join the `.ai-lite-artifacts` box right after `anchor` (a
  message or a results line), made on first use. An artifact already there by id is
  skipped, so a picture told twice is one card.

Styles: `.ai-lite-artifacts` and `button.ai-lite-artifact` in
[LitePanelStyles](LitePanelStyles.md).
