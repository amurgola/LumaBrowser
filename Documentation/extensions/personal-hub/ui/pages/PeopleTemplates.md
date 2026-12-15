# PeopleTemplates

`extensions/personal-hub/ui/pages/PeopleTemplates.js`

The markup the People page's views share ([PersonView](PersonView.md),
[ContextView](ContextView.md), [ReplyPolicyView](ReplyPolicyView.md),
[HandOffMarkView](HandOffMarkView.md), [TimelineView](TimelineView.md),
[PeopleIndexView](PeopleIndexView.md)), as ResonantJs template pieces over the
page's `hub-pp-*` classes ([PeoplePageStyles](PeoplePageStyles.md)).

## Members (static)

- `section({ title, note?, body, attrs? })`: a titled section
  (`.hub-pp-section`, its head with the title and an optional quiet note),
  then `body` (template markup). `attrs`: more attributes for the section
  element, such as `res-attr="{ hidden: !shown }"`.
- `SWATCH`: a row's colour swatch from its `color`, hidden when the row has
  none.
- `IDENTITY`: a row's handle over its quiet meta line (`.hub-pp-identity`),
  from `handle` and `meta` (left out while empty), with optional
  `handleTitle` and `metaTitle` tooltips.
- `MAKE_TIE`: the "Make it a tie" button; a click calls the view's `makeTie`
  handler with the row.
- `GROUP`: a group heading inside a section, from the row's `text`.
- `ERRORS` and `ERROR_TEMPLATES`: the place in a line for its `errors` list
  (`[]`, or `[{ key, text }]` after a refused change, drawn as
  `.hub-error[role=alert]`); register `ERROR_TEMPLATES` on the view.
  `error(err)` gives the one-entry list.
- `CONTENTS`: the class (`hub-pp-contents`, `display: contents`) of the
  wrapper a nested list needs inside a flex row.
