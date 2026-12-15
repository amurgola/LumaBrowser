# GearSection

`extensions/roleplay-mode/ui/GearSection.js`

The roleplay's section of the composer gear: the story's quick settings (reply length, tone, narrator thinking, what gets drawn, the prose passes, the turn log), its image models (rows the core fills through `panel.mediaModels`), and its actions (scene, gallery, painting the moment, a fresh start, the full settings). Each setting is stored at once, on the story as stored now, and applies from the next reply. Built on every open of the gear.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `new GearSection(ctx, panel, pictures).mount(pop)`: mounts the section on the gear's `.cm-gear-mode` wrap and fills the media rows.
- Rows: `.rp-gear-length`, `.rp-gear-tone` (saved on change, Enter blurs), `.rp-gear-thinking`, the `.rp-gear-toggle` checkboxes (`data-option`), `.rp-gear-log`, `.rp-gear-media`, `.rp-gear-scene`, `.rp-gear-gallery`, `.rp-gear-createimg` (via [TurnPictures](TurnPictures.md)), `.rp-gear-clear` (two clicks) and `.rp-gear-edit`. Rows that do not apply are hidden, not removed.
- `TOGGLES`, `MEDIA_KEYS`, `NO_REPLY_MS` ("No response yet" shows this long), `PAINT_TITLE`, `THINKING_TITLE`.
