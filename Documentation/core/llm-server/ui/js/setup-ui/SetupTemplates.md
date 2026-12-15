# SetupTemplates

`core/llm-server/ui/js/setup-ui/SetupTemplates.js`

The ResonantJs templates the Setup surfaces share: the collapsible runtime row (status badges, the primary action or its quiet state, the details panel, the install progress strip). The switch rows of the Setup cards, with their live caption hint, are [DefaultsTemplates](defaults/DefaultsTemplates.md). A view registers `SetupTemplates.TEMPLATES` and draws rows shaped the way the templates read them. The LLM rows are built by [RuntimeRowModel](runtimes/RuntimeRowModel.md), kept by [RuntimeRows](runtimes/RuntimeRows.md) and listed by the Frameworks card's view ([FrameworksTemplates](frameworks/FrameworksTemplates.md)); the Image runtime card ([ImageRuntimesCard](../image-setup/ImageRuntimesCard.md), rows from [ImageRuntimeRow](../image-setup/ImageRuntimeRow.md)) draws the same set unchanged. The Music runtime card keeps a look of its own.

## Templates

| Name | Data | Drawn as |
|---|---|---|
| `runtimeRow` | `{ key, id, name, expanded, adviceClass, adviceText, adviceTone, badges, primary, details, progressActive, progressPhase, progressBytes, progressPercent, progressIndeterminate, progressTone? }` (`progressTone`: classes on the phase words, `'fit-note bad'` for a failed install) | `.runtime-row` (`collapsed` unless `expanded`, plus `adviceClass`), `data-runtime-row` = `id`; a click on `.runtime-head` calls the view's `runtimeToggle(row)` handler |
| `runtimeBadge` | `{ label, tone, title, updatePill }` | [UiParts](../templates/UiParts.md) badge; `updatePill: true` adds `data-update-pill` |
| `runtimeAction` | `{ id, label, tone, title, disabled }` (plus anything the handler needs, such as `runtimeId`, `url`) | the shared `UiTemplates.ACTION` button; a click calls the view's `action(entry)` handler |
| `runtimeAction:state` | `{ kind: 'state', label, title, current }` | `span.runtime-state` (`is-current` when `current`): "Up to date", or empty while the upstream check has not answered |
| `runtimeDetail:desc` | `{ kind: 'desc', text }` | `.runtime-desc` |
| `runtimeDetail:meta` | `{ kind: 'meta', rows: [{ key, label, value, dim }] }` | `.runtime-meta` with one `.runtime-meta-row` per entry |
| `runtimeDetail:actions` | `{ kind: 'actions', actions: [action entries] }` | `.runtime-secondary-actions` |
| `runtimeDetail` (any other kind) | `{ kind, label, parts: [{ key, kind?, text, title?, id?, url? }] }` | `.runtime-detail-row`: the label, then the parts |
| `runtimePart`, `:strong`, `:path`, `:link` | a part as above | plain span, `<b>`, `span.path` with a title, or `button.src-link` whose click calls `action(part)` |

Key and value lines, registered separately as `SetupTemplates.KEY_VALUES` (Server Info cards, the Visual grounding card):

| Name | Data | Drawn as |
|---|---|---|
| `setupKv` | `{ key, label, value, notes }`, made with `SetupTemplates.kv(key, label, value, notes = [])` | `.kv-row` with `.kv-key` and `.kv-val`; the notes follow the value |
| `setupKvNote` | `{ key, text }` | `.muted-inline` (a mono aside) |
| `setupKvNote:muted` | `{ key, kind: 'muted', text }` | a space, then `span.luma-muted` |
| `setupKvNote:badge` | `{ key, kind: 'badge', text }` | a space, then a `luma-badge warn` |

A card body's loading line, `SetupTemplates.CARD_LOADING`: `div.luma-muted` holding `.card-loading` (a spinner and
"Loading…"), shown while the view's `loading` is true. The Server Info cards ([DiagnosticsCardView](diagnostics/DiagnosticsCardView.md)),
the Frameworks card ([FrameworksTemplates](frameworks/FrameworksTemplates.md)) and the Models directory card
([ModelsCard](models/ModelsCard.md)) put it first in their markup.

Every list entry needs a unique `key`. The head's badges sit in a `.runtime-list` span (`display: contents` in `setup.css`), so they stay in the head's flex row.

## Reusing it in another runtime card

1. `new ResonantView({ markup, templates: { ...SetupTemplates.TEMPLATES, ...own }, state, handlers }).mount(host)`.
2. In the markup, list the rows with `<div res="rows" res-use="runtimeRow" res-container></div>`.
3. Build each row in the shape above (see [RuntimeRowModel](runtimes/RuntimeRowModel.md) for the LLM one, including the Update button or "Up to date" state and the "Update available" badge with `updatePill: true`); progress fields come from [InstallProgress](InstallProgress.md)`.next`.
4. Handlers: `runtimeToggle(row)` flips `row.expanded`; `action(entry)` runs the button's action.

## Globals

None.

## Changes (2026-12-13)

`captionHint` is gone: nothing drew it once the switch rows became [DefaultsTemplates](defaults/DefaultsTemplates.md) entries with their own hint.

`SetupTemplates.tableTemplate(html)` (2026-12-13) made a `<tr>`, `<th>` or `<td>` template into a parsed element.
Removed 2026-12-14: ResonantJs now parses a string template through a `<template>` element, so the placement test
render tables and the fit-test table register their row strings as they are.
