# ContactAbout

`extensions/personal-hub/ui/settings/ContactAbout.js`

The About form of one contact at work, shared by Settings > Hub > People
([PeopleSection](PeopleSection.md)) and the Dashboard's People page
([PersonView](../pages/PersonView.md)), so both behave the same. It mounts
[ContactProfileForm](ContactProfileForm.md) (a ResonantJs view of its own)
into a host element, keeps what the user typed across a reload (the same
form is shown again in the same host, so unsaved typing stays), and carries
out the form's buttons: Save, ask
the Hub's model for suggestions (the button reads "Reading what they sent
you..." until the answer is in), and accept or dismiss one, saving anything
typed first.

It also draws the assistant's priority checkbox for the contact (workstream
A, [ContactPriorityService](../../assistant/priority/ContactPriorityService.md)):
after the form is mounted it asks `call('assistant',
'ContactPriorityService.get', [contactId])` and shows the answer in
[ContactProfileForm](ContactProfileForm.md)'s priority row. The row stays
hidden when the assistant does not answer (it is off, or the reply has no
contact), so nothing changes for a Hub without the assistant. Ticking or
unticking saves at once with `ContactPriorityService.setByUser`, apart from
the form's Save; `Let the assistant decide` calls `setByUser(id, null)` and
then `ContactPriorityService.infer`. Since PersonView uses ContactAbout, the
checkbox shows there too.

## Methods

- `new ContactAbout({ call, act, notify })`: `call(channel, ...args)`
  throws a refused reply's error; `act(fn, message)` runs, reports and
  reloads.
- `mount(host, contact, kinds, contexts = [], typed = null)`: shows the
  contact's form in `host` (`[]` contexts leaves Belongs to out). When
  `host` already holds this contact's form, the same form is shown again
  and what was typed and not saved is put back; `typed` (a capture) is put
  back instead when given. Returns a promise that settles once the priority
  row is shown or left hidden.
- `unsaved(host, contactId)` -> what was typed into the form of
  `contactId` mounted in `host` and not saved, or `null` (a form that was
  closed, or mounted elsewhere, is not asked).
