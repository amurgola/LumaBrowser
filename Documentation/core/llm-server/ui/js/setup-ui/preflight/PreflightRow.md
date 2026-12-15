# PreflightRow

`core/llm-server/ui/js/setup-ui/preflight/PreflightRow.js`

One preflight banner row as data plus its ResonantJs templates: the issue's title and detail, the button its declarative fix asks for, the sysdeps command with Copy, and the install progress strip.

## Methods

- `PreflightRow.fixKey(issue)`: `'<server>:<runtimeId>'` for install fixes, else `''`.
- `PreflightRow.key(issue, index)`: the row's list key (`vram:<card>`, the fix key, or `issue:<index>:<title>`).
- `PreflightRow.row(issue, index, ui)`: the row data; `ui` is `{ busy, progress, copied }` kept by the banner. Action entries (`{ id, label, tone, title, disabled, rowKey }`) come from `FIX_ACTIONS`: install "Download and install", open-view "Open Setup", open-settings "Open Settings", dismiss-vram "Dismiss", sysdeps "Check again" ("Checking…" while busy). A sysdeps fix adds the apt line with Copy ("Copied" for `COPIED_MS`), the packageless sonames (with their vendor hint when known) and one line per runtime from `fix.byRuntime`.
- `PreflightRow.TEMPLATES`: `preflightRow` and `preflightLine`, registered by [PreflightBanner](PreflightBanner.md).

## Globals

None.

## Changes (2026-12-13, ResonantJs)

`build(doc, issue, handlers)` (an element with listeners) became `row(...)` data and a template; the fix kind switch became the `FIX_ACTIONS` table.
