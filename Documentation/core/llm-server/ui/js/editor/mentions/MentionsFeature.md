# MentionsFeature

`core/llm-server/ui/js/editor/mentions/MentionsFeature.js`

The @mention feature of a [TextEditor](../TextEditor.md) (`ID` `mentions`): typing "@" opens the [MentionMenu](MentionMenu.md); a picked item becomes `@Label` in the text, tinted, and its context goes to the editor's tools unseen (through `contexts()`, into every tool call's `additionalContexts`) for as long as the mention stays in the text. Words after the "@" that match nothing are an @ prompt, which the [PromptWriter](../compose/PromptWriter.md) writes from. An [EditorFeature](../EditorFeature.md).

Where mentions come from is the editor's `searchMentions(query)` and `mentionContext(item)` options (with an [EditorClient](../EditorClient.md), the app's registered features; without them "@" only starts an @ prompt). The mentions are tracked by a [MentionSet](MentionSet.md), restored from what `onMentions` gave in an earlier session, and drawn as `pe-mention` marks (the @ prompt being typed as `pe-prompt`) through `editor.mark`. Copying or cutting text with a mention puts it on the clipboard without the `@`.

## Methods

- `MentionsFeature.ID`, `PROMPT_FEATURE` (`'prompt'`).
- `attach(editor)`, `detach()`, `onChange(text, change, before)`, `onInput()`, `onSelection(how)`, `onBlur()`, `onKey(event)`, `onClipboard(event, cut)`, `holdsCursor()` (the menu is open), `dismiss()`.
- `contexts()`: the context of every mention in the text, `[{ label, text }]`.
