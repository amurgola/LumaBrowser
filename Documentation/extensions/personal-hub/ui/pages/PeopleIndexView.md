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

## How it is built

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md)
mounted on the page's `aside.hub-pp-index`: the search is bound to `query`,
the context choice to `context` (`res-options`), and the list is one keyed
list of rows by kind (`indexRow` for a person, a context or To sort, with
`data-open="<type>:<id>"`; `group`; `empty`), so a reload or a new selection
only rewrites what changed.

## Methods

- `new PeopleIndexView({ open(target), search(query) })`.
- `mount(host)` -> this, `update(index, selected)`, `dispose()`.
