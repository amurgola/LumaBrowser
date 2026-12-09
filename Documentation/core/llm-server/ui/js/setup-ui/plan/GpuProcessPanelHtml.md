# GpuProcessPanelHtml

`core/llm-server/ui/js/setup-ui/plan/GpuProcessPanelHtml.js`

The markup of [GpuProcessPanel](GpuProcessPanel.md).

## Methods

- `html(listing, { confirmPid, busyPid, message })`: the header with Refresh,
  the message line, then per card its name with "<free> free of <total>" and
  one row per process: `program`, `path` (dim, ellipsized; the title has the
  full command and PID), memory (`unknown` for Windows N/A), and End process,
  Confirm end plus Cancel, Ending..., or the policy's reason. A null listing
  reads "Reading the cards...", an unavailable one "Could not list GPU
  processes: <reason>.". Everything interpolated is escaped.
- `shortfallText({ neededMiB, freeMiB })`: "The engine asked for N MiB more on
  the card and found M MiB free: free at least D MiB, or ask for less.", or
  null when there is no shortfall. [PlanExplainerHtml](PlanExplainerHtml.md)
  shows it under the out-of-memory advice.
