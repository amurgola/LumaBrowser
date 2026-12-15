# ShareDialog

`extensions/tab-share/ui/ShareDialog.js`

The Tab Share dialog for one tab (`.lm-overlay`, added to the body while
open, a ResonantView over `MARKUP`): the tab's title and, on its own
monospace line, its address (each hidden when missing); View only / View and
interact as radio cards; the link with Copy, the watcher line and dot; a
`.luma-callout.warn` notice; and the footer buttons (the `tsDialogAction`
rows): Cancel and Create link before the share exists, Stop sharing and Done
after. It follows [the design system](../../../ui/DesignSystem.md): the cards
look like the Settings radio cards, and the one primary button is Create
link, then Done (Copy and Stop sharing are plain `.luma-btn`s).

## Methods

- `new ShareDialog(owner, tabId, tab)`: `owner` is the
  [TabShareRenderer](TabShareRenderer.md) (`status`, `shareForTab`, `invoke`,
  `refresh`, `stop`, `dialogClosed`); the mode starts as the share's, else
  View only.
- `open()`: adds and binds the dialog, listens for Escape, fades it in
  (`is-open` two frames later).
- `update()`: redraws from the owner's status; an unavailable backend shows
  its reason (or `Sharing is currently unavailable.`) as the warning and
  disables Create link.
- `close()`: stops listening, tells the owner, fades out and leaves the page
  120 ms later.

Picking a mode on a live share calls `setMode`; a refusal shows its error.
Create link calls `share(tabId, mode)`, shows a failure as the warning, else
refreshes and selects the link. Copy copies the link (falling back to
selecting it and `execCommand('copy')`) and reads `Copied` for 1.5 s. Escape
or a backdrop click closes. Done takes Create link's place once the share
exists, often from the `changed` push before the share call returns, so it
ignores clicks for 400 ms after that swap: a double click on Create link used
to close the dialog (ISSUES.md 20). A dialog opened on an existing share has
no guard.

## Globals

Reads `navigator.clipboard`, `document.execCommand`; listens for `keydown` on
`document` while open.
