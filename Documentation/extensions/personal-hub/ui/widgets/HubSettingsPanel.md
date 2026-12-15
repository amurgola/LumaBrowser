# HubSettingsPanel

`extensions/personal-hub/ui/widgets/HubSettingsPanel.js`

The Hub's settings on the Dashboard: a dialog over the page with the
settings that shape the distilled view (summaries and their model, contexts,
people) and the focus assistant's (its switch and settings, and its rulings),
so they can be changed without leaving for Settings. It shows the
very same section classes as Settings > Hub
([SummarySection](../settings/SummarySection.md),
[ContextsSection](../settings/ContextsSection.md),
[PeopleSection](../settings/PeopleSection.md),
[AssistantSettingsGroup](../settings/AssistantSettingsGroup.md) with
[RulingsSection](../settings/RulingsSection.md) under it) and plays the part of their
settings tab: it gives them `invoke`, `notify` and `reloadAll`
([HubSection](../settings/HubSection.md)), and sends every call through the
Dashboard host to the main-process handlers the settings tab uses
([HubIpcHandlers](../../HubIpcHandlers.md)), or for the assistant through
its door on the tier [AssistantTier](../AssistantTier.md) picks. Setting up
accounts (calendars, trackers, sign-ins, automation) and the assistant's
machine signals stays in Settings > Hub (the machine-signal section imports
helpers the Dashboard does not serve). Listed in the
manifest's `dashboard.assets`, together with the section files it imports.

## Behaviour

- The dialog (`.hub-settings`, `role="dialog"`, labelled `Hub settings`)
  sits in a full-page backdrop (`.hub-settings-backdrop`), drawn by one
  ResonantView (markup from `_markup(sections)`, tabs `TAB`, foot `FOOT`)
  mounted on that backdrop, appended to the document body so it is not
  clipped by the widget that opened it (the host carries the backdrop press,
  `res-onmousedown`, written before `mount`).
  [HubWidgetStyles](HubWidgetStyles.md)`.ensure` is called first.
- Head: the title `Hub settings`, the pane switch (`.hub-settings-tabs`, a
  tablist with `aria-selected`) and the close button
  (`.hub-settings-close`).
- Panes (`PANES`): `summary` (`Summaries`), `contexts` (`Contexts`),
  `people` (`People`) and `assistant` (`Assistant`, `ASSISTANT_PANE`: the
  [AssistantSettingsGroup](../settings/AssistantSettingsGroup.md) with
  `options.more` = `[RulingsSection]`), one `.hub-settings-pane`
  (`data-pane`, `res-scope` so the section keeps its own markup and
  bindings) each holding that section's markup; only the shown one is
  displayed. A pane's `options` are
  passed to its section's constructor. All are built, bound and loaded when
  the panel opens; switching only changes which one is shown. An unknown
  pane name opens on `summary`. The assistant's off notes
  ([AssistantOffNote](AssistantOffNote.md)) and the People page's replies
  line open the panel on `assistant`.
- The notice line (`.hub-settings-notice`, id `ext-hub-notice`) under the
  head shows what a section reports, plain or red (`is-error`), and clears
  after `NOTICE_MS` = 6000.
- Foot: `Accounts, calendars, task trackers, automation and the
  assistant's machine signals are set up in Settings > Hub.`.
- Escape, the close button and a mouse press on the backdrop outside the
  dialog close it. Closing unbinds the sections, disposes the view, removes
  the element and the key listener and clears the notice timer.
- One panel per page (`_current`): opening it from a second widget closes
  the first and opens it there.

## Methods

- `static open(host, pane = 'summary', doc = document, target = null)`:
  closes the current panel if there is one, opens a new one and returns it.
  `panel.shown` is a promise that resolves once the sections are loaded.
  `target` is what the pane's section should show first (see `show`).
- `static openPerson(host, person, doc = document)`: opens the `people`
  pane on one contact with what is known about it showing; `person` is
  `{ contactId, name }`. The activity widget calls it when a known person
  is clicked ([HubInboxWidget](HubInboxWidget.md)).
- `static closeCurrent()`: closes the open panel, if any. The focus and
  activity widgets call it from `dispose()`.
- `new HubSettingsPanel(host, doc = document)`: builds one instance of each
  section with the panel as its tab.
- `isOpen()`.
- `async show(pane = 'summary', target = null)`: builds the dialog, binds
  every section to its pane and loads them; resolves once they are loaded.
  With a `target`, the shown pane's section gets `focus(target)` after it
  is bound and before the loads, when it has a `focus` method
  ([PeopleSection](../settings/PeopleSection.md)`.focus`).
- `close()`.

What a section expects of its settings tab:

- `invoke(channel, ...args)`: `host.call('settingsInvoke', channel, args)`.
  The channel names are the settings tab's, and the reply is the same
  `{ success, ...payload }` or `{ success: false, error }` envelope. Only
  the channels in `HubIpcHandlers.PANEL_CHANNELS` are answered. The
  assistant's channel (`invoke('assistant', name, args)`) goes instead to
  [AssistantTier](../AssistantTier.md)`.envelope(host, name, args)`: a setup
  name (a save, a reply policy, a profile import) on `assistantSetup`,
  anything else on `assistant`, answered in the same envelope. A remote
  device's setup calls are refused by core; the refusal shows where the
  section shows its errors (beside the save button for the assistant's
  settings).
- `notify(message, ok)`: the notice line; `ok` false is red.
- `async reloadAll()`: loads every section in parallel; one failing section
  reports on the notice line and never blocks the others. Does nothing once
  closed.

## Host calls

`settingsInvoke`, `assistant`, `assistantSetup`.

## Why

The gear sits where the user notices that something is off: a card filed
under the wrong context, summaries still written by rules. Sharing the
section classes and the handler table means there is one implementation of
each setting, so it reads and behaves the same in both places. The panel is
limited to what shapes the view; anything that signs in or holds a token
keeps to the Settings page.
