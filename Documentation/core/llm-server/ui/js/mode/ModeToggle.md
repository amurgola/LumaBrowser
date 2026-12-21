# ModeToggle

`core/llm-server/ui/js/mode/ModeToggle.js`

The LLM tab's top-level Setup / Chat / Code slider. It shows one surface,
mounts the chat and the editor lazily, persists Setup or Chat (never Code: it
belongs to one conversation), and follows deep links and switch requests.

## Methods

- `new ModeToggle({ doc?, win?, api? (window.llmDiagAPI), chatMode, codeEditor, setupNav })`.
- `start()`: finds `#modeSlider` (with `button[data-mode]`), `#setupRoot`,
  `#chatRoot`, `#codeRoot`; mounts a markup-less ResonantView on the slider
  (its buttons in `llm-tab.html` bind `res-style` on `current`, `res-onclick`
  `pickSetup` / `pickChat` / `pickCode`, and the Code button `res-attr` hidden on
  `codeAvailable` with title `codeTitle`); wires events; boots. Resolves after
  boot.
- `applyMode(mode, persist)`: Code without an open folder conversation becomes
  Chat. Toggles `hidden` on the roots, `body.chat-mode` (Chat only, so chat's
  body overlays stay hidden on Code), `body.code-split` (Code with the chat
  docked), mounts on first use, calls `api.setUiMode` when persisting, and
  dispatches `luma-mode-changed` (detail: the mode).
- `openSetupPage(view)`: Setup, then `setupNav.go(view)`.
- `setSetupNav(setupNav)`, `current`.

Boot: `api.getUiMode()` (fallback setup) without persisting; then a
`#setup[/<view>]` hash opens that page, `#chat` opens Chat; on Setup, a pending
`consumePendingSetupExpand() === 'plan'` opens the plan explainer, and a pending
`consumePendingSetupModel()` path is sent as a [ShowModelEvent](../models/ShowModelEvent.md).

Host `showSetup` payload: `page` opens that page, `expand: 'plan'` the explainer, and `model` (a weights file, sent
after a Hugging Face page install) a ShowModelEvent; having heard it live, the tab also clears main's pending copy.

## Where the slider sits

The slider is `position: fixed` and keeps one place in all three modes, so it does not move under the pointer on a switch: `top: 9px` (`chat.css .mode-slider`), which centers its 34px on a line 26px from the top. Each surface puts its header row on that line: Chat's `.cm-topbar` and Code's explorer header and tab strip (`.ce-tree-head`, `.ce-bar`) are all 52px tall (they also end on one line when the chat is docked beside the editor), and Setup's `.page-head` is lifted onto it by a negative top margin (`setup.css`). `right` changes in one case only: in Chat the slider steps left of an open artifact panel. In Code it stays in the corner, docked chat or not, and whichever header is under it keeps the room free ([CodeEditorLayout](../code/CodeEditorLayout.md)). A new surface, or a header whose height changes, has to keep that line.

## Collaborators

- `chatMode`: `{ mount(root, api), show(), hide() }` (legacy `window.LumaChatMode`, ported by A1).
- `codeEditor`: `{ mount(root, api), show(conversationId), hide(), wantsChatDock() }` ([CodeEditor](../code/CodeEditor.md)).
- `setupNav`: `{ go(view) }` (legacy `window.LumaSetupNav` from setup.js).
- `api`: `getUiMode`, `setUiMode`, `onShowChat(cb)`, `onShowSetup(cb({ page?, expand? }))`, `consumePendingSetupExpand`.
- Window events in: `hashchange`, `luma-switch-mode` (detail setup/chat/code),
  `luma-code-surface` (detail `{ available, conversationId, root }` from the
  chat shell on every conversation open and leave; gates the Code pill),
  `luma-code-dock`. Out: `luma-mode-changed`.
- [SetupDeepLink](SetupDeepLink.md), [PlanExplainerOpener](PlanExplainerOpener.md).

## Globals

Reads `window.llmDiagAPI` (default api) and `location.hash`. Writes none.
