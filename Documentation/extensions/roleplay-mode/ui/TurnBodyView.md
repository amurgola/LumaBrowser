# TurnBodyView

`extensions/roleplay-mode/ui/TurnBodyView.js`

A roleplay reply's body: narration paragraphs as scene prose and character lines as the character's face beside their attributed words. The paragraph text is escaped inline markdown from [DialogueText](DialogueText.md) (a rendered body, written as HTML); the paragraphs, faces and names are the view's rows. Mounted on the turn's `.cm-asst-body` in place of the core's markdown, which folds every paragraph into one.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `TurnBodyView.on(body, onDrawArt)`: the view of a body element (one per element).
- `show(content, characters)`: draws the paragraphs and flushes.
- Markup: `.rp-body-rows` (`display: contents`) holding `.rp-narr` and `.rp-line` rows; a line has the face (art or initial disc, `RoleplayTemplates.face`), `.rp-line-text`, `strong.rp-speaker` and the text.
