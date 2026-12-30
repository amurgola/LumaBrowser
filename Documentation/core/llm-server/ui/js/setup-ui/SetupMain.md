# SetupMain

`core/llm-server/ui/js/setup-ui/SetupMain.js`

Builds and starts the LLM tab's Setup main panel: the Defaults, launch plan,
Runtimes and Models cards, the [system status line](system/SystemStatusStrip.md)
that folds the healthy system cards, the
[Jump to a setting button](nav/SetupJumpButton.md), the Server Info diagnostics, the
[Advanced view](advanced/AdvancedView.md), [extension Setup tabs](extensions/SetupExtensionTabs.md)
and [sub-view navigation](nav/SetupNavigator.md), with their live event wiring.
The page entry constructs it with the preload API and the collaborators other
modules own.

## Methods

- `new SetupMain({ api, doc?, win?, modelList?, modelSearch?, openers? })`.
- `start()`: wires every listener (nav clicks, the Advanced sub-tabs, extension
  tabs, the body click router, live events, fit-test events, the
  Refresh button) and resolves after the first `load()`.
- `load({ force }?)`: the [DiagnosticsLoader](diagnostics/DiagnosticsLoader.md)
  pass. Only Refresh and a finished driver install force a host re-probe.
- Cards built: runtimes, runtimeActions, fitTest, models, defaults,
  plan and `drivers` (the [DriverInstallPanel](diagnostics/DriverInstallPanel.md),
  whose reload is a forced `load`) and `hostFixes` (the
  [HostFixActions](diagnostics/HostFixActions.md) the GPU and CUDA card views call).
- Public fields for the page entry: `systemStrip` ([SystemStatusStrip](system/SystemStatusStrip.md)),
  `jumpButton` ([SetupJumpButton](nav/SetupJumpButton.md)), `navigator` ([SetupNavigator](nav/SetupNavigator.md)),
  `advanced` ([AdvancedView](advanced/AdvancedView.md)), `extensionTabs`
  ([SetupExtensionTabs](extensions/SetupExtensionTabs.md)), `ctx` ([SetupContext](SetupContext.md)).
- One [ExtensionTabNav](extensions/ExtensionTabNav.md) view over `#pageNav` is shared: the extension tabs add their
  buttons to it and the navigator lights the current one.

## Wiring for the page entry (wave 3)

```js
import SetupMain from './setup-ui/SetupMain.js';
import PreflightBanner from './setup-ui/preflight/PreflightBanner.js';

const setup = new SetupMain({ api: window.llmDiagAPI, modelList, modelSearch,
  openers: { image: () => imageSetup.open(), music: () => musicSetup.open(), knowledge: () => knowledgeSetup.open() } });
setup.start();
new PreflightBanner({ api: window.llmDiagAPI }).start();
```

Call it after `FoldMemory.install(document)` (the Defaults card renders remembered folds).

`setup.navigator` replaces legacy `window.LumaSetupNav` (`go(view)`,
`flushPending()`, `current()`). Legacy readers were `mode-toggle.js` (deep links
`#setup/<view>` and the showSetup `{ page }` payload) and `chat-mode.js` (the
"open LLM setup" path); pass the navigator to their ports.

## Collaborators

Owned by agent B2 (image-setup, music-setup, model-list, model-search). This
class takes them injected and never imports their files.

| Collaborator | Interface used | Legacy global |
|---|---|---|
| `modelList` | `mount(mountEl, namespace, { onAction? })` returning a controller with `set(rows, { preserveExpanded? })`, `patchRow(key, patch)`, `patchAll(fn(row) -> patch or null)`. Rows follow the `mlRow` contract ([ResonantTemplates](../resonant/ResonantTemplates.md)). Namespaces used: `'mlLlmRows'`, `'mlLlmAddon'` (with `onAction(row, act, event, button)` for `data-ml-act` buttons). | `window.LumaModelList` |
| `modelSearch` | `open()` (the `[data-open-model-search]` button) | `window.LumaModelSearch` |
| `openers.image` | `()`: lazy init when the Image view is shown | `window.__lumaImageSetupOpen` |
| `openers.music` | `()`: lazy init when the Music view is shown | `window.__lumaMusicSetupOpen` |
| `openers.knowledge` | `()`: opens the Knowledge view's cards ([KnowledgeSetupPanel](../knowledge-setup/KnowledgeSetupPanel.md)) each time it is shown | none (new) |

Contract the other way: the body click router toggles `.collapsed` on any
`.runtime-row` whose `.runtime-head` is clicked, including the Image and Music
runtime rows, which rely on it (legacy image-setup.js says so). The model-search
modal fires `window` event `luma-models-changed` after a download; this class
refreshes the library on it.

## Events

Listens to `window` `luma-models-changed`, and through the preload
`onRuntimeEvent` (row progress through `ctx.cards.runtimes.rows.applyEvent` ([RuntimeRows](runtimes/RuntimeRows.md)); `finalize` refreshes the library with runtimes),
`onModelEvent` (`done` refreshes the library, and so does `settings`, which follows a download's `done` once its model card's recommended settings were filled in), `onServerEvent`, `onAddonEvent`,
`onFitTestEvent`. A [ShowModelEvent](../models/ShowModelEvent.md) calls `cards.models.reveal(path)`, after the first
load: that load repaints every card body, so a row revealed earlier would be thrown away.

## Globals

Reads `window.llmDiagAPI` only through the injected `api`; listens on `window`
and `document.body`. Writes none itself; [SetupExtensionTabs](extensions/SetupExtensionTabs.md)
writes `window.LumaSetupExt`.

## Changes (2026-11-22, framework refactor)

The click router gets `ctx.rows`. The Runtimes card is the Frameworks card; see [RuntimesCard](runtimes/RuntimesCard.md).

## Changes (2026-12-24)

`new SetupMain({ ..., imageSearch })`: `{ open() }` for the Image models card's search button, passed to the click
router beside `modelSearch`.
