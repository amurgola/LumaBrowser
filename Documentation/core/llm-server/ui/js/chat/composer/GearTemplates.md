# GearTemplates

`core/llm-server/ui/js/chat/composer/GearTemplates.js`

The gear panel's ResonantJs templates. [GearPanel](GearPanel.md) draws its rows
from them by `kind`; [GearToolList](GearToolList.md) reuses the check row for
its tools.

## Templates (`gearRow:<kind>`)

- `section` (`{ label }`), `subsection` (`{ label, sub }`, the second part
  muted, "Tools for this chat").
- `check` (`{ id, label, on, title, classes }`): a `.cm-gear-tool` checkbox
  row; a change calls the view's `check` handler with `on` already written.
- `attach` (`{ busy }`): Attach a file.
- `model` (`{ label }`): the model pill, keeping `cm-model-pill` for the
  picker's anchor and the PWA's info intercept.
- `plan` (`{ text, title }`): the launch-plan line.
- `media`, `mode`, `tools`: empty `res-scope` slots for
  [MediaModelChoice](MediaModelChoice.md), the mode's `renderGear` and the tool
  list. A view is mounted on the slot itself; the panel's list leaves its inside alone.

`GearTemplates.TEMPLATES` is the map a view registers.

## Changes (2026-12-30)

The model pill carries `aria-haspopup="listbox"`.
