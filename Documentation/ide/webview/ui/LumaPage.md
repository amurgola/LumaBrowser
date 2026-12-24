# LumaPage

`ide/webview/ui/LumaPage.js`

The IDE chat page shared by the JetBrains plugin (JCEF) and the VS Code extension (webview): a DOM port of the
`luma` terminal session that renders the same terminal-bridge frames with the same tool grammar. It owns the page
state and wires the parts below together; the socket, the editor and the files stay on the host side.

The page is one [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on `#app` without
markup: the `res-*` bindings are written in `ide/webview/index.html`. Each part declares its variables
(`static initialState()`), its handlers (`static handlers(page)`) and its templates, and writes its variables
through the view; LumaPage merges them (`LumaPage.PARTS`, `LumaPage.TEMPLATES`) and mounts the view before it builds
the parts. The framework itself (`window.Resonant`) is bundled in front of the page's modules by
[WebviewAppBundler](../../../tools/ide/WebviewAppBundler.md); under the VS Code webview's policy (no `unsafe-eval`)
it reads the binding expressions without `eval`.

## Methods

- `new LumaPage(grammar, win = window)`: `grammar` is the CLI's ToolGrammar (`window.LumaToolGrammar`). Collects
  the elements it still needs by id (`app`, `scroller`, `approval`, `input`), mounts the view and builds Transcript,
  AnswerStream, ContextChips, Composer, ApprovalBar, HeroCard, PageChrome and FrameRouter. Public fields: `grammar`,
  `el`, `state` (PageState), `host` (HostLink), `view` (the page's ResonantView) and the parts.
- `start()`: paints the chrome, sets `window.__luma = { dispatch }`, adds the window Escape handler and
  sends `ready` to the host.
- `dispatch(msg)`: one host message by `kind`: `frame` (to FrameRouter), `state` (merged into PageState), `theme`,
  `reset`, `focus`, `insertText`, `send` (fill the box and submit), `note`, `abort`.
- `submit()`: sends the box's text as `prompt { text, context }` with the attached chips, or as `followup` while a
  turn is streaming; offline it flashes "LumaBrowser is not connected."
- `abort()`, `beginTurn(text, context)`, `endTurn()` (sends `turnEnded`), `newToolBlock(tool, params)`.

## Host contract

Page to host: `window.__lumaSend(json)` with `{ type, payload }`: `ready`, `prompt`, `followup`, `approve`, `abort`, `removeContext`, `openFile`, `showDiff`, `insert`, `copy`, `start`, `reconnect`, `settings`, `turnEnded`. Host to page: `window.__luma.dispatch(message)`.

## Globals

Writes `window.__luma`; reads `window.__lumaSend` (through HostLink), `window.LumaToolGrammar` (passed in by
entry.js), `document`, `requestAnimationFrame`.

## Model menu and writing help (2026-12-24)

- Parts added: `models` ([ModelMenu](ModelMenu.md)), `editorCalls` ([HostEditorCalls](HostEditorCalls.md)) and
  `writing`, the chat's own
  [ComposerEditor](../../../core/llm-server/ui/js/chat/composer/ComposerEditor.md) built over
  [PageChatContext](PageChatContext.md) and the host-routed editor client.
- When the state turns `ready` and the app can be asked ([PageState](PageState.md)`.canAsk`), the prompt box gets the
  app's text editor (`_offerWritingHelp`): a suggestion at the cursor once the typing pauses, and actions on a
  selection. A box that already has it asks again what it may offer. When the state leaves `ready`, the calls still
  out fail.
- The window's `focus` asks the app for its models again (the header follows a model changed in LumaBrowser).
- The page sends its host one new message, `bridge { type, payload }`, for the frames `list-models`, `set-model`,
  `editor-request` and `editor-cancel`; the hosts relay only those.
- The bundle grew from about 245 KB to about 410 KB: the editor's module graph comes whole (its history, mentions
  and other features are imported by its feature list even though the box uses two of them).
