# GearPanel

`core/llm-server/ui/js/chat/composer/GearPanel.js`

The composer's gear panel, this chat's options: Attach a file (desktop), the
model row (keeps the `cm-model-pill` class the picker anchors to and the web
app's phone stylesheet restyles; a tap asks the `modelInfo` collaborator first, which on a phone shows the
host's model instead of the picker) with a one-line launch-plan summary, this chat's image,
image editor and video model, Suggest replies, Use memory in this chat,
Watch the browser tab live (a global preference), and the per-chat tool list.

The panel is one ResonantView: `.cm-gear-pop` holds a flat list of rows by
`kind` ([GearTemplates](GearTemplates.md)): section and subsection headings,
check rows (Suggest replies, Use memory in this chat, Watch the browser tab live), Attach a file, the model
pill, the plan line, and three empty slots (`.cm-gear-media`, `.cm-gear-mode`,
`.cm-gear-tools`, each `res-scope`) that [MediaModelChoice](MediaModelChoice.md),
the mode's `renderGear` and [GearToolList](GearToolList.md) fill.

## Methods

- `toggle(btn)`, `open(btn)`, `close()`, `fit()` (re-fit under the clip edge on
  resize and whenever the tool list grows), `showModelLabel()` (repaints the
  model pill's label; [ModelPicker](ModelPicker.md) calls it).
- `GearPanel.planLine(serverStatus)`: `{ text, title }` or `null`: "Running: Full
  GPU offload · 16,384 ctx" from the planner's Decision note (first clause, split
  on ". " or the planner's dash, never inside "llama.cpp"); `null` unless ready or
  starting.

Clicks inside the panel or its nested model popover keep it open.

## Reply choices (2026-11-09)

The "Suggest reply choices" row is left out when the active mode's listing
says `choices: false`: there is nothing to toggle, the router never adds the
document to that mode.

## A mode's own section (2026-11-12)

A chat mode whose definition has `renderGear(pop, ctx, panel)` owns the panel
below the model row. The hook is called with a `.cm-gear-mode` wrapper placed
after the model row and the plan line, the mode context
(`ModeContext.forHooks()`: the conversation, its meta, `setMeta`) and
`{ close, fit, mediaModels }` for the panel. A hook that throws has its wrapper removed, so
the panel is left with the model row.

For such a mode the attach, media models, replies, memory, browser and tools rows are
hidden: they mean nothing to a mode that runs its own turn (a roleplay). The
definition's `gearKeep` (any of `'attach'`, `'media'`, `'choices'`,
`'memory'`, `'browser'`, `'tools'`) names the
ones it still wants. A mode without `renderGear`, and plain chat, get every
row as before.

`chat.css` adds `.cm-gear-field` for a mode's labelled row (a label with a select or a text input).

## Media models (2026-11-16)

Under the model row and the plan line sits a `.cm-gear-media` holder that
[MediaModelChoice](MediaModelChoice.md) fills with a "Media models for this
chat" section: this chat's image, image editor and video model, each a
`.cm-gear-field` select. The holder is placed when the panel opens and the
rows arrive once the host has said what is installed, after which the panel
is fitted again. It stays empty when the image engine is not set up, when no
job has a model installed, and on the web client.

A mode with its own gear section does not get that holder (unless its
`gearKeep` names `'media'`), because a mode that draws its own pictures keeps
its image models in its own data. It places the same rows itself:
`panel.mediaModels(holder, binding)` fills a holder the mode put in its
section, with `binding` saying which jobs to list and where the picks live
(`{ jobs?, picks(), pick(job, id) }`, see
[MediaModelChoice](MediaModelChoice.md)). The roleplay mode binds Image and
Image editor to its story's `baseModel` and `editModel`.

## Memory (2026-12-30)

A "Memory, for this chat" heading and the "Use memory in this chat" row
(`.cm-gear-memory`) sit after the reply choices. The row sets
[MemorySwitch](MemorySwitch.md) and is left out where the host has no memory (the
web client).
