# GpuProcessPanel

`core/llm-server/ui/js/setup-ui/plan/GpuProcessPanel.js`

The "What is using GPU memory" panel inside the failure block of the "How your
model is running" card ([PlanExplainer](PlanExplainer.md)), shown when the
failure is out of memory.

## Methods

- `new GpuProcessPanel(ctx)`: `ctx` is the SetupContext.
- `mount(container)`: takes over the freshly painted `#planGpuProcs`, unhides it
  and reads `api.listGpuProcesses()`. Does nothing without the container or the
  API call (a Network Sharing guest's shim has none).
- Clicks: Refresh re-reads; End process turns into Confirm end and Cancel; the
  second click calls `api.endGpuProcess(pid)`, shows "Ended <name>. Start the
  server again when you are ready." or the error sentence, then re-reads the
  list. The message and confirmation survive card re-renders (one instance per
  card).

## Globals

None (the container comes from the card).
