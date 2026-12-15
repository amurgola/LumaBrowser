# PreflightInstall

`core/llm-server/ui/js/setup-ui/preflight/PreflightInstall.js`

Runs a preflight "Download and install" fix on the right runtime surface and streams its events to the banner as progress updates.

## Methods

- `new PreflightInstall(api)`; `run(issue, onProgress)` resolves `{ ok: true }`, or `{ ok: false, error }`; the banner shows "Failed: <error>" and re-enables the button. No DOM.
- `PreflightInstall.progressFor(type, payload)`: start, resolved, download, extract, finalize -> progress options, else null.

## Globals

None.
