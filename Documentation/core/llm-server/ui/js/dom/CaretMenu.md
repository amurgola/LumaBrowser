# CaretMenu

`core/llm-server/ui/js/dom/CaretMenu.js`

The pick list that opens while typing: the chat's `/` and `@` menus ([ComposerCommands](../chat/composer/ComposerCommands.md)) and the text editor's @mentions ([MentionMenu](../editor/mentions/MentionMenu.md)). Rows of icon, label and hint in a popover (`cm-cmd-pop`, styled in `luma-components.css`); Up and Down move the highlight (wrapping), Enter or Tab picks, Escape closes, and a row picks on mousedown so the text box keeps focus. What the rows are and where the popover sits are the caller's (the notes page's `[[` menu, [WikilinkFeature](../../../../../extensions/notes/ui/page/WikilinkFeature.md), uses it too).

The popover is a [ResonantView](../resonant/ResonantView.md) of its own: the rows are a keyed list (`menuRows`, template `caretRow`) inside a `cm-cmd-list` box with `display: contents`, so they lay out as the popover's children; the highlight is each row's `selected` (class `on` and `aria-selected`), and the icon is trusted HTML written with `res-html`, or the inline image at the item's `iconSrc` when it has one (a tab's favicon in the chat's `@` menu). `show` draws at once, so the caller can measure the popover to place it.

## Methods

- `constructor(host, { onPick, className })`.
- `show(items)` -> the popover, already drawn (a second call redraws the same popover); items are `{ icon, iconSrc, label, hint, ... }`, at most `CaretMenu.MAX_ITEMS` (8).
- `CaretMenu.iconSlot(cls)`: the icon slot markup a row reads `{ iconSrc, icon }` through: two `cls` slots, one shown, the inline image (`img.cm-tab-fav`) while `iconSrc` is set, else the trusted `icon` HTML. The composer's chips and tab picker ([ComposerTemplates](../chat/composer/ComposerTemplates.md), [TabContext](../chat/composer/TabContext.md)) draw their favicons with it.
- `close()`, `isOpen()`, `onKey(event)` (true when consumed).
