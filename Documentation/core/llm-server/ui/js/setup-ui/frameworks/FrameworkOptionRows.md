# FrameworkOptionRows

`core/llm-server/ui/js/setup-ui/frameworks/FrameworkOptionRows.js`

The rows of one framework's Options fold in the Frameworks card: only the options its active build declares (`framework.options`, see the Options contract of [FrameworksView](../../../../runtimes/FrameworksView.md)).

## Methods

- `FrameworkOptionRows.rows(framework, context)`: [DefaultsRows](../defaults/DefaultsRows.md) entries, the choice rows first (a custom choice with a caption is followed by its `caption` line), then the switches in one `grid` entry; `[]` when nothing is drawn. `context`: `{ rows, prefs, npuNames, servesDefault, hints }` (`hints`: the live words last written, `{ ramPin, peerGpus }`).
- `FrameworkOptionRows.shown(framework, context)`: the options that get a control: custom ones of kind `toggle` or `choice`, known ones listed in `KNOWN`, and `pinModelRam` only when `prefs.ramPinSupported()`.
- `FrameworkOptionRows.controlId(frameworkId, optionId)`: `fw-<framework>-<option>`. `hintOf(optionId)`: the live hint name of a known option (`ramPin`, `peerGpus`) or null.
- `FrameworkOptionRows.isOn(value)`, `isKvFull(value)`.
- `KNOWN`: label, caption, help key (into [DefaultsHelp](../defaults/DefaultsHelp.md)`.HELP`, where all help copy lives) and live hint of `kvCacheType` (segmented Full/Half), `maxConcurrent` (the parallel ladder), `openvinoDevice` (the [DefaultsOptions](../defaults/DefaultsOptions.md) device set naming a detected NPU), and the switches `tensorSplit`, `noMoeGpuCache` (shown inverted as "MoE GPU cache"), `cacheReuse` ("Context retention"), `usePeerGpus`, `pinModelRam`.

## Controls and values

Every row carries `fwOption` (`<frameworkId>:<optionId>`) and `fwValue`, drawn on its control (the checkbox, or the hidden input of a segmented picker) as `data-fw-option` and `data-fw-value`; `fwValue` which tells [FrameworkControls](FrameworkControls.md) how to read it (`VALUE`): `bool`, `not` (inverted switch), `number`, `text`, `optional` ('' sends null). Only the OpenVINO device's Auto sends null: null removes the framework's own value, so any other control always sends an explicit value. Full KV precision is the position `f16` (`KV_FULL`); a stored null, '' or `f16` reads as Full.

Custom options: `toggle` is a switch, `choice` a segmented picker over `custom.choices`, with `custom.label`, `custom.caption` and `custom.help` (the help escaped, since the help line writes HTML); `note.text` joins the caption, and `note.tone === 'warn'` gives it the warning colour (`.fw-option-note.is-warn`). A choice's caption sits on a line under its row (`.fw-option-caption`).

## Live captions

The RAM pin and Peer GPUs switches show their live words (from [RamPinHint](../defaults/RamPinHint.md) and [PeerGpusHint](../defaults/PeerGpusHint.md), written by [RuntimesCard](../runtimes/RuntimesCard.md)) only when `servesDefault`, in the frame of the framework that serves the default model: both describe the default model.

## Why

"Only show the options that are actually selectable for that instance type": the active build decides, and the copy is shared with what the Chat defaults card used to show.

## Changes (2026-12-13, ResonantJs view)

`html(framework, context)` became `rows(framework, context)`; the views draw the entries with [DefaultsTemplates](../defaults/DefaultsTemplates.md). The `#ramPinHint` and `#peerGpusHint` spans are gone: the words sit in the row's `.defaults-caption-hint`.
