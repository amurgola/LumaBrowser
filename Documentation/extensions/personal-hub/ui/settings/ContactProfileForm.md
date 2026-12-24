# ContactProfileForm

`extensions/personal-hub/ui/settings/ContactProfileForm.js`

The form under a contact in the people section
([PeopleSection](PeopleSection.md)): what the Hub keeps about it for the
assistant. A contact is a person or a general contact (a business, or
someone not placed yet) and the fields follow the kind, drawn from the form
the main process describes (`kinds`, which is
[ContactProfile](../../contacts/ContactProfile.md)`.KINDS`); further details
(a phone number, an address) and free notes can be added, and what a model
proposed from the conversations waits here to be accepted or dismissed. The
form also says which context the contact belongs to, which is where their
mail and direct messages are filed
([ContextService](../../context/ContextService.md)).
One ResonantJs view per open form (an instance of this class), mounted into
a host element; the kind's fields are a
[FieldForm](../../../../core/llm-server/ui/js/forms/FieldForm.md) mounted in
the form's `data-role="fields"` slot. Every control is bound two-way to the
view's state, so reading the form never reads the page.
[ContactAbout](ContactAbout.md) creates it and carries out what its buttons
ask for (the `actions` it is given).

## The form

- The root `.ext-hub-profile` carries `data-profile` (the contact id) and
  `data-kind` (the kind shown now).
- A segmented switch (`Kind of contact`), one button per kind
  (`data-action="kind"`, `data-kind`, `active` and `aria-pressed` on the
  current one), with the help `A business, an organisation or anyone not
  placed yet is general.`.
- `Belongs to` (`_context`), a select (`data-profile-context`) of the
  contexts with `Not set` first, the contact's own `contextId` selected.
  Its tooltip reads `Mail and direct messages from this contact are filed
  under this context, whichever account they arrive in`. When nothing is
  picked but the contact's `homeContextId` names a context (its relation
  does, as in `Acme employee`), the unset choice reads `Not set (<name>,
  from the relation)`, because that context already counts. The row is not
  drawn while there are no contexts.
- The priority row (`data-role="priority"`), hidden until
  `showPriority(contact)` gives it the assistant's answer: the label
  `Priority`, ONE checkbox `Matters more than most` (`data-priority-flag`)
  and the why (`data-priority-why`): `Set by you.`; `Inferred: <reason>.
  Tick or untick to decide yourself.`; `Inferred, not a priority: <reason>.
  ...`; or `Not decided yet...` while unset. When the user set it, `Let the
  assistant decide` (`data-priority-reset`) hands it back to inference.
  Nothing else: no level, no second flag, no keywords.
- The fields (`data-role="fields"`), a FieldForm, one row per field
  (`data-field` is the key, the control's `name` too), the label beside the
  control (`LABEL_WIDTH` = 132px, the rows carry `ext-hub-profile-field`,
  styled by the form's own `<style>`): a text input for `text` and
  `birthday` fields, the hint as placeholder, and a select for a `choice`,
  `Not set` first. A birth date without a year is stored as `--10-31` and
  shown as `10-31`.
- The details (`data-role="details"`), one keyed row each (`data-detail`): a
  label input (`data-detail-label`, placeholder `Phone, address, works
  at`), a value input (`data-detail-value`) and `Remove`
  (`data-action="remove-detail"`). `Add a detail`
  (`data-action="add-detail"`) adds an empty row.
- The notes (`data-profile-notes`), a textarea with the placeholder
  `Anything the assistant should know: how you get on, what they usually
  want, how to answer them`.
- When suggestions wait (`data-role="suggested"`, hidden while there are none): `Suggested from
  conversations. Nothing here is kept unless you accept it.`, then one row
  per suggestion (`data-suggestion`, the suggestion id) reading `Label:
  value (why)` with `Accept` (`data-action="accept-suggestion"`) and
  `Dismiss` (`data-action="dismiss-suggestion"`).
- `Save` (`data-action="save-profile"`) and `Suggest from conversations`
  (`data-action="learn"`, reading `Reading what they sent you...` and
  disabled while `setLearning(true)`, titled `Have the Hub's model read what this
  contact sent you and propose details. Nothing is saved until you accept
  it.`).

## Methods

- `new ContactProfileForm(actions)`: `actions` is `{ save(), learn(),
  answer(suggestionId, accept), priority(isPriority or null) }`, called by
  the buttons (Save, Suggest, Accept or Dismiss, the priority tick and
  `Let the assistant decide`).
- `mount(host)` -> this: draws the empty form into `host`. `host`,
  `contactId`: where it is mounted, and the contact shown.
- `show(contact, kinds, contexts = [])`: shows the contact as stored.
  `contact` is as `listContacts` gives it (`{ id, kind, contextId,
  homeContextId, profile: { fields, details, notes, suggested } }`);
  `kinds` is `[{ kind, label, fields }]`; `contexts` is `[{ id, name }]`,
  the contexts the contact can belong to (`[]` leaves Belongs to out). An
  unknown kind shows the first kind's fields. Picking another kind in the
  switch draws that kind's fields, empty; nothing is saved until Save.
  `Add a detail` adds an empty row and focuses its label.
- `read()` -> `{ kind, fields: { key: value }, details: [{ label, value
  }], notes, contextId? }`, trimmed: what Save sends. Every field of the
  kind is sent, so an emptied one clears; detail rows without a label or a
  value are left out. `contextId` is the chosen context (`''` for `Not
  set`, which clears it) and is left out when the form has no context
  select, so a save then changes no context.
- `capture()` -> the same shape exactly as typed, half-filled detail rows
  included, so a later showing can put it back; `contextId` is `null`
  without a select.
- `restore(typed)`: puts back what `capture` took from an earlier showing
  of the same contact's form: the kind, every field value, the detail
  rows, the notes and the picked context.
- `showPriority(contact)`: the priority row for the assistant's contact
  (`{ isPriority, prioritySource, priorityReason }`), or hidden for `null`.
- `setLearning(busy)`: the Suggest button's waiting state.

## Why

The fields come from the main process instead of being written here, so
the form shows what the Hub stores and checks. It is listed in the
manifest's `dashboard.assets` because the Dashboard serves widget files
unbundled: ContactAbout imports it, and the Dashboard's settings panel and
People page show ContactAbout
([PersonalHubExtension](../../PersonalHubExtension.md)).

## Writing help (2026-12-23)

The notes box is marked `data-writing-help="Notes about a contact"`. It gets the app's text editor where the form shows on the Dashboard; in the browser's Settings window, which is not watched, it stays a plain box.
