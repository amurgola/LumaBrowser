# PeoplePageStyles

`extensions/personal-hub/ui/pages/PeoplePageStyles.js`

The stylesheet of the People page ([HubPeoplePage](HubPeoplePage.md)),
injected once beside the widgets' [HubWidgetStyles](../widgets/HubWidgetStyles.md),
whose `hub-*` classes and `--hub-*` token aliases the page reuses. Follows
Documentation/ui/DesignSystem.md: neutral surfaces, the accent only for
focus and the primary button, contexts by their own colour as small
swatches, counts as plain muted text. Every class is prefixed `hub-pp-`.

A person or context is `.hub-pp-split`: a main column (head, the Activity
and Details panes) and a sticky side column for the graph. At 640 px wide or
less (`@media`, width only, the desktop layout untouched): the list and the
detail take turns (`.hub-pp.has-open`) with a Back button, the split stacks,
the graph is left out while Activity shows, inputs take the full width,
timeline rows wrap without their time-column indent, and section notes wrap
under their titles.

`.hub-pp-contents` (`display: contents`) is the wrapper a nested list needs
inside a flex row ([PeopleTemplates](PeopleTemplates.md)); a line's error in
one still takes the full width of the line.

## Methods

- `ensure(doc)`: adds the `<style>` once.
