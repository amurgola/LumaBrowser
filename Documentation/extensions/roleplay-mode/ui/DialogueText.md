# DialogueText

`extensions/roleplay-mode/ui/DialogueText.js`

Reads a roleplay reply into the paragraphs the turn shows: narration, and character lines led by `**Name:**` with the character's face. The text of each paragraph is escaped inline markdown (bold, italic, code); within a line, quoted speech is set apart from the action around it.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `DialogueText.paragraphs(content, characters)`: the rows `{ key, kind: 'narration' | 'line', html, ...face }` drawn by [TurnBodyView](TurnBodyView.md). It strips `<<<WORLD>>>` and choices blocks, splits a speaker tag in mid paragraph onto its own line, and unbolds a stray name tag.
- `DialogueText.sanitize(content)`, `DialogueText.inlineMarkdown(text)` (escaped through HtmlEscaper), `DialogueText.attributedHtml(rest)` (quoted speech vs muted action).
- `SPEAKER_TAG`: the `**Name:**` pattern.
