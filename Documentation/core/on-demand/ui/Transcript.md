# Transcript

`core/on-demand/ui/Transcript.js`

The panel's message log as entries of [OnDemandPanel](OnDemandPanel.md)'s `messages` list, and the templates they are
drawn from (`res-use="odMessage" res-use-by="role"` on `#log`).

| Template | Role | What it draws |
|---|---|---|
| `odMessage` | `user` | a "You" bubble (text) |
| `odMessage:live` | `live` | the rolling transcription preview |
| `odMessage:assistant` | `assistant` | the steps (`odStep`, hidden while there are none), the "Thinking" marker while `thinking`, and the body: rendered markdown or an escaped error, written with `res-html`; `error` adds the `error` class |
| `odMessage:empty` | `empty` | "Talk to this page" with the clickable examples (`odExample`, calls the view's `example` handler) |
| `odStep` | | one step: `{ tool, label, status }`, status `''` while running, then `done` or `fail` |

Every entry has `key, role, text, html, error, thinking, steps, examples`.

## Methods

- `new Transcript(view, logElement)`.
- `clear()`: the empty state with `EXAMPLES`.
- `addUser(text)`, `addAssistant(html, { error, thinking })` -> the entry as the view holds it (writes to it are drawn).
- `showPartial(text)`: the live preview bubble (`''` shows "Listening…", null removes it).
- `restore(rows)`: history rows; assistant content through MarkdownRenderer, an
  error escaped with the `error` class; no rows shows the empty state.
- `scrollBottom()`: pins the log to the bottom once the page is drawn.
