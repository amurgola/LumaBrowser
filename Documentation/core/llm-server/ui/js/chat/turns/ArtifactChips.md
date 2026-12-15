# ArtifactChips

`core/llm-server/ui/js/chat/turns/ArtifactChips.js`

A turn's artifacts: images and video as inline thumbnails (a sized skeleton
until the bytes land; video autoplays muted like a GIF, an image fallback swaps
in), audio as an inline player, live modules mounted inline
([LiveArtifacts](LiveArtifacts.md)), anything else a chip opening the panel.
One entry per artifact id. An image thumbnail sits in a `.cm-art-thumb-box`
beside a `.cm-art-mark` brush (shown on hover or focus) that opens the region
editor on it (`ctx.regions.markArtifact`); the thumbnail is a button itself,
so the brush is a sibling rather than a child. A turn's media lay out by count
(`cm-artifacts--hero` for one image or video, shown up to 640 px wide;
`cm-artifacts--grid` for several, square cells); thumbnails use the cache's
blob `url`.

The box is part of a turn's [TurnView](TurnView.md): `ArtifactChips.MARKUP` is a
`.cm-artifacts` list of `artifacts` rows drawn by kind (`artifact` chip, `artifact:image`
thumbnail with its brush, `artifact:plainImage`, `artifact:video`, `artifact:audio`,
`artifact:live` slot), hidden while empty, with the layout class from `artifactsLayout`.
A thumbnail's skeleton shows until its `src` is known.

## Methods

- `model(message, turn)`: `{ artifacts, artifactsLayout }`. Bytes not in the cache yet are
  asked for once per turn; when they arrive the turn's `onMediaLoaded()` draws them.
- `userImages(message, turn)`: a user turn's thumbnails as rows; a live image gets its
  brush (`markId`) once the meta event paired it with its artifact (same count, by position).
- `handlers(message)`: `openArtifact` (the side panel), `markArtifact` (the region editor).
- `place(turn, message)`: after a draw, moves each cached live module into its slot.
- `sync(asst, message)`: redraws the turn holding `asst` from its message. Used when a
  background task's pictures arrive under a finished reply
  ([BackgroundTaskArtifacts](../jobs/BackgroundTaskArtifacts.md)).
- `ArtifactChips.isVisual(artifact)`,
  `ArtifactChips.layoutFor(count)`, `ArtifactChips.TEMPLATES`.
