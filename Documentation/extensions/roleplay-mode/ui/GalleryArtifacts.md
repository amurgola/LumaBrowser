# GalleryArtifacts

`extensions/roleplay-mode/ui/GalleryArtifacts.js`

Every picture a roleplay holds (per-turn shots, scene backgrounds, character face, emotion and figure art, and wardrobe outfits) as a flat list the gallery groups, and the two things the gallery does to one: remove it, and wear an outfit.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `GalleryArtifacts.collect(data)`: the items, each with a unique `id`, its group and whether it is worn now.
- `GalleryArtifacts.remove(data, item)`: drops the picture from the story data.
- `GalleryArtifacts.wear(data, item)`: makes an outfit the character's current one.
- `ART_KEYS`.
