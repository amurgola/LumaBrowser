# EndpointRow

`extensions/site-apis/ui/EndpointRow.js`

One endpoint under a site card, as the `sapiEndpoint` template: name, status pill (`validated` / `draft` /
`broken`), a `uses LLM` badge when a step is `llm_transform`, the tool name as a click-to-copy chip (validated
endpoints only), the description, a "Params: ... Last run: ..." line, the Run, Runs and Delete buttons, and the
detail area: the run slot (where [SettingsPage](SettingsPage.md) mounts a [RunForm](RunForm.md)) or the run history
([RunList](RunList.md) rows, `Loading...`, `Could not load runs.` or the empty line).

## Members

- `EndpointRow.ROW`, `EndpointRow.TEMPLATES` (`sapiEndpoint` plus the run row).
- `EndpointRow.row(site, endpoint, detail)`: the keyed row (`key: endpoint.id`); `detail` is `'run'`, `'runs'` or
  null, the detail open for it.
- `new EndpointRow({ invoke, reload })`: the row actions.
- `copyTool(row)`: `window.electronAPI.copyToClipboard` when the preload offers it, else the shared
  `Clipboard.copyText`; the chip reads `Copied` (or `Copy failed`) for 1.5 s.
- `remove(row)`: `Dialogs.confirm`, `deleteEndpoint(id)`, `reload()`.

Opening and closing the detail, and remembering it across a refresh, belong to SettingsPage (ISSUES.md 2: a run's
reload and the `changed` push used to wipe the result within half a second of the run).
