# Notice

`core/llm-server/ui/js/notice/Notice.js`

The one inline notice: a `.luma-callout.luma-notice` with an optional title, lines of text, at most one action and a close button. Its state is the tint and the words; there is no dot, icon or stripe. The rules it follows are in the design system's [Notices](../../../../../ui/DesignSystem.md#notices) section. Styles: `core/llm-server/ui/css/luma-components.css` (`.luma-notice*`).

It draws through the shared `notice` template ([UiTemplates](../templates/UiTemplates.md)): `render` mounts a small [ResonantView](../resonant/ResonantView.md) of one notice on a detached element, draws it at once and hands back the notice element, so imperative callers (the Setup placement notices) get the same markup a view gets from `res-use="notice"`. A view shows its notices with the template directly. It replaced the per-extension copies `AgentNotice` and `ToolNotice`.

## Methods

- `Notice.render(notice, onDismiss?)` returns the element. `notice`: `{ kind?, title?, text?, lines?, action? }`.
  - `kind` is `info`, `ok`, `warn` or `bad`. `bad` gets `role="alert"`, the others `role="status"`.
  - `text` then `lines` become one `.luma-notice-line` each; empty lines are dropped. All text is set as text, never parsed as markup.
  - `action`: `{ label, run() }`, drawn as a quiet secondary button.
  - `onDismiss()` shows the close button (the stroked close icon, `aria-label` and title "Dismiss").
  - The `.luma-notice-controls` box (action, then close) is hidden when there is neither.
  - The element comes back detached (no parent), ready to be placed.
- `Notice.kindOf(kind)`: the kind, or `info` for anything unknown, so a typo never paints a failure as a success (`UiTemplates.noticeKind`).
- `Notice.KINDS`, `Notice.DISMISS_LABEL`: the kinds and the close button's name, kept on UiTemplates.

## Globals

None.
