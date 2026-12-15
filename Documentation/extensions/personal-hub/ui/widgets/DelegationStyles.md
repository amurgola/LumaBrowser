# DelegationStyles

`extensions/personal-hub/ui/widgets/DelegationStyles.js`

The few styles the waiting-on view and the delegate action add to the Hub's shared widget stylesheet ([HubWidgetStyles](HubWidgetStyles.md)), injected once. Built on the `--hub-*` aliases and the design tokens: neutral rows, the warning color only beside its words ("Overdue since ..."), the not-sent notice as a `--warning-dim` tint with a title in the status color, and the delegate action's quiet hint under "Someone else" (`.hub-handoff-hint`, muted, aligned with the controls).

## Methods

- `static ensure(doc = document)`: adds the style element once.
