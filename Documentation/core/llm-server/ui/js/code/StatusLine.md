# StatusLine

`core/llm-server/ui/js/code/StatusLine.js`

The status line in the surface's status bar (`.ce-foot`), the surface view's
`statusText` and `statusKind`
([CodeEditorLayout](CodeEditorLayout.md)): errors stay, other messages clear
after 2.6 s.

## Methods

- `new StatusLine(layout)`.
- `show(message, kind?)` with kind `ok`, `error` or empty.
