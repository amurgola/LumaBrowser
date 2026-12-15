# LitePanelTemplates

`extensions/ai-chat/ui/lite-panel/LitePanelTemplates.js`

The ResonantJs templates of the AI Chat side panel, in the legacy CSS vocabulary
(`.ai-msg`, `.ai-run-group`, `.ai-msg-step`, `.ai-lite-card`; styles in the shell's
`ai-chat-panel.css` and [LitePanelStyles](LitePanelStyles.md)). `TEMPLATES` is
registered on the panel view ([LitePanel](LitePanel.md)).

| Template | Row | Draws |
|---|---|---|
| `aiRow` (assistant), `aiRow:user`, `aiRow:taskNotice`, `aiRow:turn` | a thread row by `kind` | a message (`msgId` as `data-msg-id`, "You:"/"AI:" label, `text` or `html` written with `res-html`) or the slim results line, each followed by its artifacts; the turn: run group (`runShown`, `runOpen`, `runTitle`, `runMeta`, `steps`), the streamed answer (`msgShown`, `html`), artifacts, "Stopped before finishing." (`stopped`) and the error line (`errorText`) |
| `aiStep`, `aiStep:card`, `aiStep:open`, `aiStep:plain` | a run step by `kind` | a step line (`status` class, `text`); an approval or takeover card (`title`, `detail`, `buttons` as `aiCardButton`); an artifact line that opens (`openArtifact`) or a plain one |
| `aiCardButton` | `{ label, tone, disabled, choice }` | a `.luma-btn` (UiParts.button, `primary` by `tone`) calling `answerCard` |
| `aiArtifact`, `aiArtifact:open` | `{ kind, text, artifactId }` | an artifact line under a message |
| `aiHistoryItem`, `aiHistoryEmpty` | `{ id, title, time, active }` | a `.ai-history-item` button (`openConversation`), "No conversations yet." |
| `aiToolEntry` (note), `aiToolEntry:group`, `aiToolEntry:tool` | the tool checklist | a note line, a group heading, a `.luma-check` (UiParts.check) bound to `enabled`, calling `toggleTool` |

A message row's root is a `.ai-lite-contents` wrapper (`display: contents`) around the
message and `ARTIFACTS`, its `.ai-lite-artifacts` box (hidden until it holds one), so the
box is still the message's next sibling and the thread's layout is the old one.

## Globals

None.
