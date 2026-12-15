# ShareTurnView

`core/network-sharing/webapp/public/js/share/ShareTurnView.js`

One shared turn in the chat's classes, as a ResonantJs row (`TEMPLATES`:
`svTurn` for a status line, `svTurn:user`, `svTurn:assistant`, plus the artifact
templates and the chat's [AttachmentCard](../../../../../llm-server/ui/js/chat/turns/AttachmentCard.md)
templates).

## Methods

- `new ShareTurnView(artifacts)`: a [ShareArtifacts](ShareArtifacts.md).
- `row(message, index)`: a user turn (`.cm-turn.user`): attached files collapsed into
  the chat's attachment cards (images skipped: they come from the artifact refs),
  then the typed text as `.cm-user-bubble` (textContent) when there is any or no
  attachment, then artifacts. Otherwise an assistant turn (`.cm-turn.assistant` >
  `.cm-asst` > `.cm-asst-body` with `MarkdownRenderer.render`), artifacts, and
  a `.sv-error` line `[<error>]` (text). No reasoning pane: the projection never
  carries it.
- `ShareTurnView.status(text)`: a `.sv-status` row.
- `ShareTurnView.handlers(drawNow)`: the handlers the rows call (`fillAttachment`,
  which fills an opened file card's body and draws it at once).

A user row's `attachments` are `AttachmentCard.row` entries drawn as a nested list
in `.sv-attachments` (`display: contents` in `share-view.css`, so the cards sit in
the turn as in the chat).
