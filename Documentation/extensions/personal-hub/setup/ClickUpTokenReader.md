# ClickUpTokenReader

`extensions/personal-hub/setup/ClickUpTokenReader.js`

Reads a personal API token off ClickUp's settings page in the user's tab, in
the main process: the fields and text of the page, what the page's copy button
handed over since the last look, then the clipboard.

## Methods

- `new ClickUpTokenReader({ tabs, readClipboard })`: `tabs` is the
  [SessionTabs](../connections/SessionTabs.md) (`run`); `readClipboard()`
  answers the clipboard's text (default: nothing).
- `read(tabId)`: the token, or `null` when neither the page nor the clipboard
  shows one. A tab that is gone or a clipboard that throws reads as nothing.
- `ClickUpTokenReader.find(text)`: the first match of `PATTERN` in the text, or
  `null`.
- `PATTERN`: `pk_<digits>_<16 or more letters and digits>`, ClickUp's personal
  token form.
- `PAGE_JS`: the snippet run in the page. On its first run in a page it
  starts listening to the page's copy button (it wraps
  `navigator.clipboard.writeText`): text that holds a token is kept under
  `Symbol.for(COPIED_KEY)` on the window, and the page is told the copy worked
  even when the clipboard refused it. Each run answers a kept token (and
  forgets it), else a token in an `input` or `textarea` value, else one in a
  piece of visible text (script and style text is skipped). Other text the
  page copies goes to the clipboard untouched.

## Why

- The token goes from the page straight to the Hub. It is read by the tool
  handler in the main process ([ClickUpSiteSetup](ClickUpSiteSetup.md)), never
  passed in as a tool argument and never part of what the model is told.
- Text is read one node at a time because the page's whole text runs a token
  into the label of the button beside it ("...789Copy"), which still matches
  the pattern and is then refused by ClickUp. A masked token in the list
  ("pk_42212...X2RG", with an ellipsis character) never matches.
- ClickUp shows a new token masked and gives it out only through "Copy to
  clipboard" (seen by the user, 2026-12-04). The clipboard cannot be relied
  on for that: Chromium refuses a write from a tab that does not hold the
  keyboard, which is the case while the model clicks and the user's focus is
  on the island. So the token is caught at the page's own call.
- The clipboard is only a fallback for a page that hides the value behind a
  Copy button, and only text that matches the token pattern is taken from it.
