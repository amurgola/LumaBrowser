# ModeLauncher

`core/llm-server/ui/js/chat/modes/ModeLauncher.js`

Starts a conversation in an extension chat mode: preflight (the mode's own, else
[ModePreflight](ModePreflight.md)), setup (the mode's `openSetup(api, ctx)` with a
lazily created inline host (`ctx.setupHost`) and the mode's declared schema
(`ctx.setupSchema`), else its schema form through
`chatExt.openSchemaInline`, else none; a cancel restores the previous screen),
create the conversation and persist its meta up front, render and theme it, then
let the mode send its opening turn (marked as a first turn for the AI title).
Modes with `agent: true` start with tools on.

## Methods

- `start(modeId, presetData?)`: preset data (an external launcher) skips setup.
- `checkPendingIntent()`: takes a one-shot `api.chat.takeIntent()` only after the
  mode list loaded (it is read-once on the server). A `{ compose }` intent goes to
  [ComposeIntent](ComposeIntent.md) instead of a mode.
- `leaveActive()`: clears editor chips, lets
  [EmptyConversationDiscard](../conversation/EmptyConversationDiscard.md) remove
  the conversation if nothing happened in it, and calls the outgoing mode's
  `onLeaveConversation` (before the mode is reassigned).

## Reply choices (2026-11-09)

A mode listed with `choices: false` starts with `state.choicesEnabled` off
(the router refuses the document for it anyway; the flag keeps the gear panel
honest).
