# QuickPrompt

`core/llm-server/ui/js/chat-ext/QuickPrompt.js`

The small text prompt the image and character-art fields open for a subject:
a [ResonantView](../resonant/ResonantView.md) of a `.luma-modal` card
(`cm-quick-prompt`) with a textarea bound to its text.

## Methods

- `QuickPrompt.open(title)` shows the card with OK and Cancel; resolves the
  trimmed text (an empty answer is `null`) or `null` on Cancel or a backdrop
  click.

## Writing help (2026-12-23)

The textarea is marked `data-writing-help="Quick prompt"`, so on the chat page it gets the app's text editor when focused ([WritingHelp](../editor/WritingHelp.md)).
