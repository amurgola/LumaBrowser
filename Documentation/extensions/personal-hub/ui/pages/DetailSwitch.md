# DetailSwitch

`extensions/personal-hub/ui/pages/DetailSwitch.js`

The Activity / Details switch in the head of a person
([PersonView](PersonView.md)) or a context ([ContextView](ContextView.md))
on the People page. Activity is what passed with them, day by day (the
timeline, and a context's activity card above it); Details is how they are
set up (a person's ties, relations, addresses, About and merges; a
context's people and rules). Both panes stay in the page and only one
shows, so switching loses nothing typed. Which one opens first, and
remembering the user's choice per person or context, is the page's
([HubPeoplePage](HubPeoplePage.md)).

## Methods (static)

- `element(mode, onChange)`: the segmented control (`.hub-pp-switch`);
  a click shows that pane in its view and calls `onChange(mode)`.
- `pane(mode, current, children)`: one pane (`.hub-pp-pane[data-pane]`),
  hidden unless `mode` is `current`.
- `apply(view, mode)`: shows the pane of `mode` in a view and marks its
  button.
- `ACTIVITY` = `'activity'`, `DETAILS` = `'details'`.
