# RoleplayExtension

`extensions/roleplay-mode/RoleplayExtension.js`

The Roleplay Mode extension's main-process side: registers the `roleplay` chat
mode, its IPC channels and the flag-gated Roleplay Lab Setup tab, and publishes
the Lab service for the core `core.rpLab.*` IPC controller.

## Methods

- `new RoleplayExtension({ requireCore? })` (`requireCore` defaults to
  [CoreRequire](CoreRequire.md)`.require`; tests inject a fake).
- `activate(context)` registers the descriptor from
  [RoleplayModeDescriptor](mode/RoleplayModeDescriptor.md) (postProcess is a
  [RoleplayPostProcessor](pipeline/RoleplayPostProcessor.md)), registers
  [RoleplayIpcHandlers](mode/RoleplayIpcHandlers.md), applies the
  [LabFlag](mode/LabFlag.md) and sets `global.__lumaRpLabService` to a
  [LabService](lab/LabService.md) built over `context.chat.generateImage`, core
  `roleplay-lab/LabHarness` (through CoreRequire), the image server's
  `getDefaults()` and the chat router's `chatStore` ([HostGlobals](HostGlobals.md)),
  plus `context.chat.complete` for the Lab's text run.
  Resolves `{}`.
- `activate` also starts a background sync of the body and surface grounding
  cards into the knowledge base ([BodyGrounding](grounding/BodyGrounding.md),
  [SurfaceGrounding](grounding/SurfaceGrounding.md)).
- `deactivate()` clears `global.__lumaRpLabService` if it is still ours. The
  chat mode is unregistered by the extension manager.
- `RoleplayExtension.LAB_SERVICE_GLOBAL` (`__lumaRpLabService`).

## Entry files

- `manifest.js`: unchanged id `roleplay-mode`,
  `distributable: true`, optional `core:llm-service` and `core:database`,
  `chatUi: { file: './chat-ui.js', assets: ['./roleplay.css', './rp-lab.js', './shared.js', './timeline.js', ...the ui/ modules, ...the ui/lab/ files] }`,
  `settings` tab `roleplay-mode` with `./settings.html`, `main`, `renderer`.
  Purpose header added; comments reworded.
- `main.js`: `{ activate, deactivate }` delegating to one RoleplayExtension.
- `chat-ui.js`: a module entry over the `ui/` classes, see [chat-ui](chat-ui.md).
- `renderer.js`: a module entry over `ui/RoleplaySettingsTab.js`, see
  [renderer](renderer.md); `settings.html` carries its `res` bindings.
- `rp-lab.js`: the Lab Setup tab's classic entry (a runtime-registered Setup tab loads as a classic script), which
  imports the Lab's module `ui/lab/RoleplayLab.js`, see [rp-lab](rp-lab.md).
- `shared.js` (the page copy): a classic-script exception, see [shared](shared.md). `roleplay.css` is copied
  unchanged (em-dashes removed from CSS comments).
- `emotions.catalog.json`: data, copied unchanged.

## Renderer contract (for the renderer porter)

Chat events emitted by postProcess, unchanged names and payloads: `mode:world { messageId, characters, scenes, activeSceneId, currentState, newCharIds, newSceneId, sceneChanged }`, `mode:progress { messageId, label }` or `{ messageId, done: true }`, `mode:image-start { messageId }`, `mode:image-stage { messageId, stage, b64, mime }`, `mode:image { messageId, b64, mime }`, `mode:image-fail { messageId, canceled? }`, `mode:scene-art { sceneId, b64, mime }`, and from core's ModeReaction when the polish pass rewrote a reply, `mode:content { messageId, content }`. The Lab adds `lab:step` (LabHarness), `lab:text` (the text run) and `lab:comparison { composite, integrated }` on `core.rpLab.event`. IPC: `ext.roleplay-mode.getLabFlag` / `setLabFlag(on)` -> `{ enabled }`, and the four debug channels (see RoleplayIpcHandlers). The setup tab is `{ id: 'roleplay-lab', label: 'Roleplay Lab', file: './rp-lab.js' }`.

## Changes (2026-11-09)

The Lab service also gets `router: () => HostGlobals.chatRouter()`: the Lab
tab's text run plays its turns through the app's own chat router.
