# TurnActions

`core/llm-server/ui/js/chat/turns/TurnActions.js`

A settled reply's action row (Copy, Regenerate, Read aloud, Edit on the newest
reply only, the tok/s pill, the "‹ n/m ›" variant pager) and token strip (the
turn's totals, plus the context fill on the last answer), as markup and variables of
the turn's [TurnView](TurnView.md). Buttons keep their `data-tact` hooks
(`copy`, `retry`, `speak`, `edit`, `vprev`, `vnext`).
A prompt gets its own row: the branch pager (when the prompt was edited), Copy
(the typed text only, not spliced attachment bodies) and Edit and resend
([UserTurnEditor](UserTurnEditor.md); needs the persisted id). The pager's
label says what it switches ("Version 2 of 3 of this prompt. Each version keeps
its own replies." or "Answer 2 of 3"), and hovering an arrow previews the
version it leads to in its tooltip (one `conv.variants` fetch per button, the
typed text only for a prompt, one line of at most 90 characters).

## Methods

- `TurnActions.ASSISTANT_MARKUP`, `TurnActions.USER_MARKUP`: the rows in a turn's markup.
- `TurnActions.SPEAK`: the Read aloud button, shown by `speakShown` (a settled reply where
  [VoiceBridge](../voice/VoiceBridge.md)`.canReadAloud()`), lit (`reading`, `data-reading`)
  with its title and icon from `VoiceBridge.readButton`.
- `TurnActions.resting()`: the copy button's resting variables (a copy flashes a check or a
  cross for 1.4 s, then the title is "Copy" again).
- `TurnActions.TEMPLATES`: `turnPager`. The pager is a list of zero or one rows (`pager`), so a
  row without one has no `.cm-variants` element: chat.css keeps a prompt's row visible
  (`:has(.cm-variants)`) only when it holds a pager. The arrows' fetched previews are kept on
  the message (`_peekTitles`).
- `model(message)`, `TurnActions.userModel(message)`: the rows' variables (Edit only on the newest
  settled reply; Read aloud; the speed pill from [TurnTimings](TurnTimings.md)`.pill`; the pager; the
  tokens).
- `handlers(message, turn, editor)`: `copy`, `regenerate`, `speak`, `edit`, `previousVersion`,
  `nextVersion`, `peekPrevious`, `peekNext` (the arrow preview, on mouseover).
- `navVariant(message, delta)`: `conv.variants`, `conv.setVariant`, reload.
- `TurnActions.snippet(text)`.
