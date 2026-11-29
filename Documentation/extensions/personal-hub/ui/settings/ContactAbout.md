# ContactAbout

`extensions/personal-hub/ui/settings/ContactAbout.js`

The About form of one contact at work, shared by Settings > Hub > People
([PeopleSection](PeopleSection.md)) and the Dashboard's People page
([PersonView](../pages/PersonView.md)), so both behave the same. It draws
[ContactProfileForm](ContactProfileForm.md), keeps what the user typed
across a redraw (a reload must not take unsaved typing away), and carries
out the form's buttons: switch the kind, add or remove a detail, Save, ask
the Hub's model for suggestions (the button reads "Reading what they sent
you..." until the answer is in), and accept or dismiss one, saving anything
typed first.

## Methods

- `new ContactAbout({ call, act, notify })`: `call(channel, ...args)`
  throws a refused reply's error; `act(fn, message)` runs, reports and
  reloads.
- `html(contact, kinds, contexts = [])`: the form (`[]` leaves Belongs to
  out).
- `unsaved(form, contactId)` before a redraw -> what was typed and not
  saved, or `null`; `drawn(form, typed, kinds)` after it.
- `handles(action)`, `press(button, contactId, form, kinds)`.
