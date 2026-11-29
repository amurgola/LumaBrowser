# ContextView

`extensions/personal-hub/ui/pages/ContextView.js`

One context (a company or an area) on the People page
([HubPeoplePage](HubPeoplePage.md)), from `contextDetail`. Its head carries
the Activity / Details switch ([DetailSwitch](DetailSwitch.md)); the graph
is a side column beside either (left out of Activity on a narrow screen).

- its name and colour;
- **Activity:** the activity card the summaries wrote for it, when there is
  one (shown, never asked for), then its **Timeline**
  ([TimelineView](TimelineView.md));
- **Details:** its people, everyone filing treats as belonging to it:
  those tied to it, with their roles, Primary when it is their primary
  context and "Until <day>" for a tie that ended; then those it is inferred
  for from their description ("Vendera Employee", the same inference
  filing uses), tagged "From their description" (the text as its tooltip)
  with Make it a tie (`setAffiliation`). Nothing is converted on its own;
- the graph ([LocalGraph](LocalGraph.md)): its tied people, those from
  their description (dashed), and the people seen there who have neither;
- **Rules and sources:** the Contexts settings section itself
  ([ContextsSection](../settings/ContextsSection.md)) focused on this
  context: only its block shows, the other contexts stay in the form
  hidden, so Save contexts saves the whole set exactly as Settings does.
  The view plays the section's settings tab (`invoke` through
  `settingsInvoke`, `notify`, `reloadAll`). It sits under Details.

## Methods

- `new ContextView(page)`.
- `element(detail, mode, onMode)` -> the view (`mode` the pane to show
  first, `onMode(mode)` hears a switch); `loadRules(contextId)` binds and
  loads the section afterwards.
- `invoke(channel, ...args)`, `notify(message, ok)`, `reloadAll()`: the
  settings-tab part the section calls.
