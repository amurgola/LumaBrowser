# AdvancedSubtabs

`core/llm-server/ui/js/setup-ui/advanced/AdvancedSubtabs.js`

The Advanced view's sub-tab strip (Model Placement, Server Info, Data): toggles panes and retitles the page header.

## Methods

- `new AdvancedSubtabs(doc?, { onAutoArrange })`.
- `wire(onWired)` (once; marks the strip `data-wired`), `apply(name)`, field `current`.
- `lockAutoArrange(locked)`: disables `#advAutoArrange` (an example PC preview).
- `settled()`: resolves once the strip shows the last change.

## Globals

Reads `document` (`#advancedRoot`, `#advSubtabs`, `#pageTitle`).

## ResonantJs (2026-12-13)

A ResonantView over `#advancedRoot` with no markup of its own: the bindings sit in `llm-tab.html`. The sub-tab
buttons carry `res-style` (`active` for `current`) and `res-onclick` (`showPlacement`, `showServer`, `showData`);
the panes carry `res-attr="{ hidden: current !== '...' }"`; `#advAutoArrange` has `res-onclick="res.autoArrange"`
and `disabled: autoArrangeLocked`. The canvas host `#advBody`, the server grid and `#cardChatData` are `res-scope`
so this view leaves their insides to their own views. `apply(name)` still writes `#pageTitle`'s text directly:
the title is shared with [SetupNavigator](../nav/SetupNavigator.md), which retitles it on every view switch.
