# DetailSwitch

`extensions/personal-hub/ui/pages/DetailSwitch.js`

The Activity / Details switch in the head of a person
([PersonView](PersonView.md)) or a context ([ContextView](ContextView.md))
on the People page, as ResonantJs template pieces bound to the view's `mode`
variable. Activity is what passed with them, day by day (the timeline, and a
context's activity card above it); Details is how they are set up (a
person's ties, relations, addresses, About and merges; a context's people
and rules). Both panes stay in the page and only one shows (the `hidden`
attribute, which the narrow layout's `:has()` rule reads), so switching
loses nothing typed. Which one opens first, and remembering the user's
choice per person or context, is the page's
([HubPeoplePage](HubPeoplePage.md)).

## Methods (static)

- `markup()`: the segmented control (`.hub-pp-switch`), one button per mode
  (`data-mode`), the one equal to `mode` marked `is-on` and
  `aria-selected`.
- `pane(key, inner)`: one pane (`.hub-pp-pane[data-pane]`) around template
  markup, hidden unless `mode` is `key`.
- `handlers(onSwitch)`: the view's `showActivity` and `showDetails`
  handlers, each calling `onSwitch(mode)`; the view sets its `mode` there.
- `ACTIVITY` = `'activity'`, `DETAILS` = `'details'`.
