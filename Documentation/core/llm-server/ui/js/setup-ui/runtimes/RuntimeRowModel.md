# RuntimeRowModel

`core/llm-server/ui/js/setup-ui/runtimes/RuntimeRowModel.js`

Turns one LLM runtime record into the row data the [SetupTemplates](../SetupTemplates.md) `runtimeRow` template draws: status badges, the primary action that stays visible collapsed, the advice line and the details panel with version, path, provenance and the secondary actions.

## Methods

- `RuntimeRowModel.row(r, { advice, update, progress, expanded, busy })`: `advice` is this host's [HostRuntimeAdvice](HostRuntimeAdvice.md) entry, `update` the [RuntimeStatusStore](RuntimeStatusStore.md) upstream answer, `progress` an [InstallProgress](../InstallProgress.md) strip, `busy` disables the row's buttons.
- `statusLabel(r)`, `backendFailed(r)`.
- `badges(r, advice, update)`: status, stale, backend failure (in place of the hardware badge) or hardware, probe, pre-release, the advice gem ("◆ recommended for this PC") or a muted "not for this PC", then "Update available" (`updatePill: true`).
- Primary: Install for a missing runtime; for an installed one an Update button (title "Update <current> → <latest>"), a quiet "Up to date" state, or an empty state until the upstream check answers.
- Details: description, meta (version, path), Requires, Devices or Backend, Source and Downloaded provenance lines (upstream link, asset name, size, companions, tag link, SHA-256), How to build, then the secondary actions (Reinstall…, Uninstall, Clear registration, Relocate…, Download pre-release, Build instructions or See releases).

Action entries are `{ key, kind: 'button', id, runtimeId, url, label, tone, title, disabled }`; `id` is the [RuntimeActions](RuntimeActions.md) action.

## Globals

None.
