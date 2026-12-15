# PathHintBanner

`core/llm-server/ui/js/setup-ui/diagnostics/PathHintBanner.js`

The "Found nvidia-smi at ..." banner of the CUDA card: a one-click PATH fix, a copyable PowerShell line and a permanent dismiss.

## Methods

- `PathHintBanner.TEMPLATE`: the banner, drawn as the `pathHint` entry of the CUDA card's list (keeps `data-path-hint`, `data-fix-path` and `data-dir`).
- `PathHintBanner.row(cuda)`: the entry (`foundAt`, `command`, `canFix`, `directory`, `copyLabel`, `statusText`, `statusLineTone`, `busy`), or null without a hint or once dismissed. [HostFixActions](HostFixActions.md) writes its status and busy flag on it.

## Globals

None.
