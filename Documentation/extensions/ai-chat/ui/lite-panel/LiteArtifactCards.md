# LiteArtifactCards

`extensions/ai-chat/ui/lite-panel/LiteArtifactCards.js`

The side panel's artifact lines as rows: one line per artifact ("image: A red fox in the
snow") that opens it in a browser tab (`aiArtifact:open` / `aiStep:open` in
[LitePanelTemplates](LitePanelTemplates.md)), and the list of them under a message,
which each artifact joins once.

## Methods

- `LiteArtifactCards.row(artifact)`: `{ key, kind: 'open' | 'plain', text, artifactId }`;
  without an id the line does not open.
- `LiteArtifactCards.addTo(list, artifacts)`: pushes the artifacts with an id that
  `list` (a row's live `artifacts`) does not hold yet; returns how many.
- `LiteArtifactCards.rows(artifacts)`: the rows of a message's artifacts, each once.
- `LiteArtifactCards.open(api, id)`: `api.artifact.open(id)`, fire and forget.

## Globals

None.
