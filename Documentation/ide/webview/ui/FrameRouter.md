# FrameRouter

`ide/webview/ui/FrameRouter.js`

Renders the terminal bridge's frames (the chat router's events, relayed verbatim by the host): `meta`, `status`,
`delta`, `reasoning-delta`, `rollback`, `tool` (pending, run, done/result, cancel, approval, approval-done),
`command:output`, `artifact`, `agent`, `queued`, `followup-start`, `busy`, `bridge-error`, `done`, `error`,
`suggest`, `open-in-app-result`. Other types are the host's business and are ignored.

## Methods

- `new FrameRouter(page)`; `route(type, payload)`.

## Frames added (2026-12-24)

`models` -> [ModelMenu](ModelMenu.md)`.show`; `editor-response` -> [HostEditorCalls](HostEditorCalls.md)`.settle`.
`model` reaches the page as `state` through the host; the page reads the frame only for a pick the app refused
(`refused`), which it notes in the transcript without ending the turn.
