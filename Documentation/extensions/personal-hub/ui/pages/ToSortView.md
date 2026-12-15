# ToSortView

`extensions/personal-hub/ui/pages/ToSortView.js`

What is still to sort on the People page ([HubPeoplePage](HubPeoplePage.md)),
apart from the people the user knows. Nothing here asks for attention.

- **Maybe the same person:** each pair the Hub suggests
  ([ContactService](../../contacts/ContactService.md) `suggestions`), both
  sides with the evidence (where each was seen, how many messages, when
  last); Same person merges (undoable on the person's page), Different
  people keeps them apart for good.
- **Seen, not sorted:** the people only seen so far, most seen first, each
  opening their page, with Confirm. The list stops at the 150 most seen
  ([ContactDetail](../../contacts/ContactDetail.md) `UNSEEN`) and ends with
  one plain line saying how many others were seen less often and that the
  search finds anyone (`unseenMore`); no counter elsewhere.

The pairs come first because they need the user's judgement.

## How it is built

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md):
two keyed lists, the pairs (`pair` rows, the section hidden while there are
none) and the seen people by kind (a person, `more`, `empty`), each person
drawn from one `evidence` template (name as a link over where they were
seen).

## Methods

- `new ToSortView(page)`; `mount(host)` -> this; `show(toSort)` with the
  index's `{ suggestions, unseen, unseenMore }`.
