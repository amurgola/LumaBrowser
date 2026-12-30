# WebApp

`core/network-sharing/webapp/public/js/web/WebApp.js`

Builds the web chat client and publishes its page globals.

## Methods

- `WebApp.build(win = window, parts = {})`: [LumaApi](../transport/LumaApi.md),
  `LumaStore.open(win.indexedDB)`, the [LlmApiShim](../shim/LlmApiShim.md),
  `LumaChatExt.install(win)`, `ResonantTemplates.registerAll(ResonantRuntime.shared())`,
  `new ChatMode({ chatExt, voiceFactory: VoiceController, modelInfo })` (a [MobileModelInfo](MobileModelInfo.md)
  as the chat's `modelInfo` collaborator), and the
  [MobileDrawer](MobileDrawer.md) and the [PairingGate](PairingGate.md), whose `onMounted` attaches the drawer to
  the mounted chat. `parts` overrides `api`, `store`, `chatApi` or
  `chatMode` (tests). Returns `{ api, store, chatApi, chatExt, chatMode, drawer, gate }`.
- `WebApp.boot(win = window, parts = {})`: `build`, then
  [ServiceWorkerRegistrar](ServiceWorkerRegistrar.md), `drawer.prepare()` (before the chat reads its sidebar
  preference), and `gate.start()`;
  resolves the built parts once the gate has decided and, when the chat was let in, `gate.whenMounted()`. A
  `?conversation=<id>` link is taken out of the address first and opened after the mount
  ([ConversationDeepLink](ConversationDeepLink.md)). A `?voice=1` link is taken out the same way; after the mount
  [VoiceLaunch](VoiceLaunch.md) starts a voice conversation in a new chat and follows its window events.

ChatMode is wired the way its doc says: the chat-extension registry instance as
`chatExt` (agent-manager's "Chat with agent" bundle registers on
`window.LumaChatExt` and is loaded as a module when its descriptor says
`chatUiModule`), the VoiceController class as `voiceFactory`. No `codeEditor` or
`setupNav` on the web (the shim has no workspace, and Setup is host-only).

## Globals

Writes `window.LumaAPI` (agent-manager's AgentDirectory), `window.llmDiagAPI`
(the chat-extension registry's default api), `window.LumaChatMode` (e2e helpers);
`LumaChatExt.install` writes `window.LumaChatExt`. Reads `window.indexedDB` and
`window.Resonant` (through ResonantRuntime).

## Dropdowns (2026-12-30)

`build` installs [SelectMenu](../../../../../llm-server/ui/js/select/SelectMenu.md) on the page, so a select opens the app's own list on a computer; a touch-only phone keeps its system picker.
