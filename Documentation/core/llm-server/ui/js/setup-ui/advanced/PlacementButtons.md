# PlacementButtons

`core/llm-server/ui/js/setup-ui/advanced/PlacementButtons.js`

The placement canvas's buttons, built on the shared `.luma-btn` recipe (luma-components.css), so lanes, chips and rows
use the same buttons as the other Setup tabs.

## Methods

- `small(label, variant?, iconSvg?)`: a `button` of type button, `luma-btn luma-btn--sm` plus `variant` (`ghost`,
  `primary`); the label is escaped, and `iconSvg` (a stroked icon such as `ChatIcons.plus`) goes before it.
- `icon(iconSvg, label)`: an icon-only ghost button; `label` is its `aria-label` and tooltip.

Used by [PlacementRows](PlacementRows.md), [PlacementLanes](PlacementLanes.md) and [PlacementChips](PlacementChips.md).
