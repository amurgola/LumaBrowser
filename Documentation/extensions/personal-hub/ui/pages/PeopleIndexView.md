# PeopleIndexView

`extensions/personal-hub/ui/pages/PeopleIndexView.js`

The list on the left of the People page ([HubPeoplePage](HubPeoplePage.md)):

- a search over names, addresses and what is recorded (asks the Hub again
  after 250 ms of quiet, `peopleIndex({ query })`);
- a choice of one context (shown with two or more contexts): people tied
  to it, filed there from their description (`describedContextId`), or
  seen in it;
- one quiet "To sort" row, only while there is something to sort (no
  count);
- the people the user confirmed, each with their relation or role and
  primary context (else the apps they were seen on);
- the contexts, each with its colour.

The open person or context is marked (`is-on`, `aria-current`).

## Methods

- `new PeopleIndexView({ open(target), search(query) })`.
- `element()`, `update(index, selected)`, `paint()`, `dispose()`.
