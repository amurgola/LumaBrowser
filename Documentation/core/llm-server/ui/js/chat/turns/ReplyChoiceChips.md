# ReplyChoiceChips

`core/llm-server/ui/js/chat/turns/ReplyChoiceChips.js`

The tappable reply chips under the newest answer; a click sends that reply. A new
turn empties every strip, so a stale choice can never be re-sent. The strip is in
the turn's markup (`MARKUP`, rows of `choices`), hidden while empty or editing.

## Methods

- `ReplyChoiceChips.rows(items)`: the `choices` rows (`{ key, text }`), none for null.
- `handlers()`: `chooseReply`.
