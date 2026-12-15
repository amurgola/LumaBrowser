# HubPeoplePage

`extensions/personal-hub/ui/pages/HubPeoplePage.js` (manifest `dashboard.pages`, id `people`, title "People")

The Hub's People page, a tab of the Dashboard
([DashboardTabs](../../../../core/dashboard/ui/js/DashboardTabs.md)): the
people and contexts the Hub files everything under, managed in one place.
The list on the left ([PeopleIndexView](PeopleIndexView.md)) opens, on the
right, a person ([PersonView](PersonView.md)), a context
([ContextView](ContextView.md)) or what is still to sort
([ToSortView](ToSortView.md)), each person and context with its timeline
([TimelineView](TimelineView.md)). Styles: [PeoplePageStyles](PeoplePageStyles.md)
over the widgets' [HubWidgetStyles](../widgets/HubWidgetStyles.md).

- Every change goes through the Hub's public API (`host.call`, methods in
  the manifest's `dashboard.api`), says how it went on the notice line (an
  error stays until the next message, a success clears after 4 s) and
  reloads the list and the open detail.
- `contact.changed` and `context.changed` from elsewhere reload it (a burst
  once, after 300 ms).
- A reload of the same person keeps what was typed into About and not
  saved ([ContactAbout](../settings/ContactAbout.md)) and keeps the
  timeline's filters; opening something else starts its timeline over.
- Other modules open it on someone with `host.showPage('people', {
  contactId })`, `{ contextId }` or `{ view: 'sort' }`; the page hears it
  through `host.onShown`. The Activity widget's person links do this
  ([HubInboxWidget](../widgets/HubInboxWidget.md)).
- With nothing picked it says what the page is for.
- A person or context opens on Activity (what passed with them, in view at
  once) when it is a context or a person the user confirmed, and on Details
  for someone still to sort ([DetailSwitch](DetailSwitch.md)); a switch is
  remembered per person or context for as long as the page lives.
- To sort has no timeline, so none is asked for (asking with no subject was
  refused as "Name a person or a context.").
- On a narrow screen (640 px or less; a phone through the Network Sharing
  mirror) the list and the open detail take turns: opening something hides
  the list (`.hub-pp.has-open`), and "Back to the list" (`back()`, shown
  only there) returns to it. Width-based only, in
  [PeoplePageStyles](PeoplePageStyles.md).

## How it is built

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md)
holds the frame: the `has-open` class (`isOpen`), the notice line (`notice`,
`noticeError`), and which of the blank text, the failure line or the detail
slot shows (`shown`: `blank`, `failure`, `detail`). The list mounts its own
view in the `aside` slot; the open person, context or To sort is its own view
(`VIEWS`), mounted in a fresh host in the detail slot only when something
else is opened. A reload gives that same view the new data (`show`), so its
rows keep their elements, focus and what was typed, and the switch pane, the
dates a tie had brought up and a name being edited stay as they were.

## Methods

- `static mount(root, host)` -> the dispose function (the Dashboard's page
  contract).
- `open({ type: 'person' | 'context' | 'sort', id })`; `back()` closes it
  and shows the list.
- `call(method, ...args)`, `act(fn, message?)`, `refresh()`,
  `notify(message, ok)`, `contexts()` (`Map` id -> context), `index()`,
  `openSettings(pane)` (opens [HubSettingsPanel](../widgets/HubSettingsPanel.md)
  on that pane; [ReplyPolicyView](ReplyPolicyView.md) uses `assistant`): what
  the views use.

A save of the assistant's settings in the settings panel on the page
(`hub-assistant-changed`) or in any window (`assistant.SettingsSaved`), both
through [AssistantTier](../AssistantTier.md)`.onChanged`, refreshes the page,
so a person's replies section follows the switch at once.
