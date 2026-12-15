# GpuProcessPanel

`core/llm-server/ui/js/setup-ui/plan/GpuProcessPanel.js`

The "What is using GPU memory" panel inside the failure block of the "How your
model is running" card ([PlanExplainer](PlanExplainer.md)), shown when the
failure is out of memory.

## Methods

- `new GpuProcessPanel(ctx)`: `ctx` is the SetupContext.
- `available()`: whether the API has `listGpuProcesses` (a Network Sharing
  guest's shim has none); the card only shows the slot when it does.
- `show(container)`: mounts the panel's view on `#planGpuProcs` the first time,
  then reads `api.listGpuProcesses()` again on every call.
- `GpuProcessPanel.shortfallText(shortfall)`: the engine's stated need against
  what it found free, or null.
- `settled()`.
- Clicks: Refresh re-reads; End process turns into Confirm end and Cancel; the
  second click calls `api.endGpuProcess(pid)`, shows "Ended <name>. Start the
  server again when you are ready." or the error sentence, then re-reads the
  list. The message and confirmation survive card refreshes (one instance per
  card).

## Globals

None (the container comes from the card).

## ResonantJs (2026-12-13)

The panel is a ResonantView in the card's `#planGpuProcs` slot (`res-scope`; the card shows or hides the slot).
Cards and their processes are keyed lists; the buttons keep `data-gpu-refresh`, `data-gpu-end` (the pid) and
`data-gpu-cancel`. `GpuProcessPanelHtml` is gone.
