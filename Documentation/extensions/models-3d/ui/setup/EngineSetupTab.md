# EngineSetupTab

`extensions/models-3d/ui/setup/EngineSetupTab.js`

The "3D Models" Setup tab as one [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md): what the
add-on does, the engine builds to install and the model to download. The rows are [EngineRows](EngineRows.md).

## Methods

- `EngineSetupTab.register(win)`: registers `{ id: 'models-3d', label: '3D Models', mount }` with `win.LumaSetupExt`;
  logs and does nothing without the host.
- `new EngineSetupTab(el, api, { setTimer })`: `api.invoke(action, payload)` reaches
  [EngineSetupActions](../../engine/EngineSetupActions.md); `setTimer` is a test seam.
- `mount()`: links the stylesheet, draws and reads the status.
- `refresh()`: reads the status. When the first read fails, the reason takes the place of the page. When a later one
  fails, the rows stay, the reason goes above them, and the tab asks again. The next status that arrives takes that
  line away; the reason an action was refused stays until the next action.
- `run(action, payload)`: one action. A refusal is shown above the rows.
- `settled()`: resolves when every change so far is on show.

The status is asked for again every 0.7 s while an install or a download runs, a model is being made (which locks the
buttons), or the last read failed, and only while the pane is in the page.
