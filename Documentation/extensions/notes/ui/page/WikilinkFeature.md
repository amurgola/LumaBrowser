# WikilinkFeature

`extensions/notes/ui/page/WikilinkFeature.js`

The `[[` menu, an [EditorFeature](../../../../core/llm-server/ui/js/editor/EditorFeature.md) of each block editor on the notes page: typing `[[` opens the shared [CaretMenu](../../../../core/llm-server/ui/js/dom/CaretMenu.md) under the line with the notes whose titles match the words after it (titles only, from the app), plus `New note: <words>` when none matches them exactly. Enter, Tab or a press completes the link as `[[Title]]` (taking in a `]]` already after the caret), undoably. Escape closes it and leaves that `[[` as text. While open it holds the cursor, so no suggestion is asked for, and it takes Up, Down, Enter, Tab and Escape before the block keys.

## Methods

- `constructor({ search })`: `search(query)` -> `[{ path, title, folder }]`.
- `close()`; `ID` (`notes.wikilinks`).
