# MentionMenu

`core/llm-server/ui/js/editor/mentions/MentionMenu.js`

The @ menu in the editor. Typing `@` at the start of a word ([MentionTrigger](MentionTrigger.md)) opens the shared [CaretMenu](../../dom/CaretMenu.md) (the chat's @ menu) under the line of the `@` (placed with the surface's `pointAt`), listing what the editor's mention sources find for the word so far, each row with a person, context, thread or task icon and a hint. Where the chat's @ brings in whole tabs or the Dashboard, this picks one specific person or item. A late answer for an older query is dropped. When nothing matches and the editor offers the compose tool, the menu shows one row, `Write: <the words>` (Enter), and the words become an @ prompt. Escape dismisses that `@` (keyed by its place and the text before it), and a pick dismisses its own trigger so the menu does not open again on the inserted mention.

## Methods

- `constructor(host, surface, { search(query) -> { items }, pick(item, trigger), prompt(trigger), canPrompt(), isMention(start), onPrompt(range) })`: `host` is the editor element, `surface` the editor's [TextSurface](../surface/TextSurface.md). `prompt` runs an @ prompt; `isMention` says an `@` is already a picked mention; `onPrompt` hears the @ prompt being typed (`{ start, end }` or null) for its tint. [MentionsFeature](MentionsFeature.md) builds it.
- `MentionMenu.PROMPT_KIND`; icons for person or character, context, employer or organisation, place, group, thread, task, prompt (sparkles), and a note for anything else.
- `follow()`: re-reads the text before the cursor (input and click).
- `onKey(event)`: Up, Down, Enter, Tab, Escape while open; true when consumed.
- `close()`, `isOpen()`.
