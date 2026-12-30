# ComposerView

`core/llm-server/ui/js/chat/composer/ComposerView.js`

The composer: the textarea (grows to 220 px; Enter sends, Shift+Enter is a new
line; while a reply is being written Enter in the reply box queues the message
through [PendingMessages](../pending/PendingMessages.md)`.add` and the box's
placeholder says so; "/" and "@" open
[ComposerCommands](ComposerCommands.md), which takes Enter, Tab, arrows and
Escape while its menu is open; Up in an empty box edits the last prompt through
[ChatShortcuts](../common/ChatShortcuts.md); a paste with files goes to
[ClipboardAttach](ClipboardAttach.md)), the Send button that is Stop while
streaming (titled "Stop (Esc)"),
the gear, the open-tab picker ([TabContext](TabContext.md); hidden without a
browser), thinking pill and mic on the left (28px ghost icon buttons,
`cm-tool-btn`), the token meter on the right, the no-model notice (one plain
line with a secondary Open Setup button) and the attachment strip above, and the
AI disclaimer under the reply composer.

Each composer (the landing's and the reply box) is a ResonantView over its
`.cm-composer-wrap`, drawn from one set of variables: the chips
(`chips`, `chipsShown`, rows by `kind` from [ComposerTemplates](ComposerTemplates.md)),
the thinking dial (`effortShown`, `effortSegments`, ...), the meter (`usage*`),
the Send button (`sendIcon`, `sendClass`, `sendTitle`, `sendDisabled`), the
placeholder, `noModel`/`noModelText`, `micShown` and `tabsShown`. The parts that
own each piece ([AttachmentStrip](AttachmentStrip.md), [ThinkPill](ThinkPill.md),
[UsageMeter](UsageMeter.md), [Availability](Availability.md)) call `draw(values)`,
which sets them on every live composer and flushes at once, so the screen is right
as soon as the call returns. The textarea itself is a TextSurface for the editor
and is only bound for its placeholder and its input, paste and keydown events.

The textarea also carries the app's text editor ([ComposerEditor](ComposerEditor.md)): `wire` attaches it after the composer's own listeners, so the menus and Enter take their keys first.

## Methods

- `ComposerView.html(big)`: `big` is the landing's centred composer ("Ask
  anything, or type / for commands", no disclaimer); otherwise "Reply".
- `wire(scope)`: textarea, Send/Stop (Stop only aborts the stream on screen),
  thinking pill, gear, mic (hidden without a voice surface), Open Setup
  (switches to Setup and asks `setupNav.go('settings')`), usage, attachments,
  availability.
- `setSendStop(streaming)`, `refreshSendState()`: disabled with nothing to send
  or no model; while streaming, disabled except in the conversation that is
  streaming (one stream at a time), where the button reads Stop; another
  conversation opened meanwhile shows a greyed Send. An enabled Send (not Stop) gets
  `cm-send-ready`, the only state with the accent fill.
- `draw(values)`: sets view variables on every composer on screen and flushes.
- `putBack(text)`: puts text into the reply box ahead of what is typed there and
  focuses it ([PendingMessages](../pending/PendingMessages.md)' Edit uses it).
- `focus()`, `text()` (what is typed in the composer on screen, the one
  `focus()` lands in; the region editor's Edit now sends it), `clearReplyBox()`.
- `openSetup(page = 'settings')`: switches to Setup and asks
  `setupNav.go(page)`; the no-model notice and an
  [ErrorCard](../turns/ErrorCard.md)'s [SettingLink](../turns/SettingLink.md)
  use it.
- `ComposerView.NO_MODEL`, `SEND_TITLE`, `REPLY_PLACEHOLDER`, `QUEUE_PLACEHOLDER`, `HELD_PLACEHOLDER` (the conversation is held for its mode's reaction: Enter and Send queue the message)
  (the reply box's placeholder is switched by `setSendStop` and `wire`).

## Held conversations (2026-12-08)

`refreshPlaceholder()` (was the private `_refreshReplyPlaceholder`) is public so [ReactionHold](../modes/ReactionHold.md) can repaint it. Enter and the Send button queue instead of sending whenever `state.busy()`, which covers a conversation held for its mode's reaction as well as a streaming turn.

## Memory pill (2026-12-30)

The views' `memoryOff` handler, the x of the "Memory" pill, calls
[MemorySwitch](MemorySwitch.md)`.disable()`, as `docsOff` does for the documentation pill.
