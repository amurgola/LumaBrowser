# DoneStep

`core/shell/ui/wizard/steps/DoneStep.js` (ES module)

The review step: Path or Workflow, Features, Chat model or LLM, Images, the Builder's Agent API line, Webhook, the
"Check for updates automatically" switch and the status line Finish reports into. Drawn as the `summary` section.

## Methods

- `render()`: plain personas see Path and Ready labels instead of Workflow, Features and model names; the Agent API row
  fills from `getApiPort` and `getMcpEnabled`; the update switch reflects `getAutoCheckUpdates` (default on).
- `summary()`: the live summary section (its `autoUpdate`, `statusTone`, `statusText`), or null; used by
  [WizardFinisher](../WizardFinisher.md).

## Globals

Reads `window.electronAPI` (getApiPort, getMcpEnabled, getAutoCheckUpdates).
