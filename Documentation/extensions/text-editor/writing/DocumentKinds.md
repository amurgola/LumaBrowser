# DocumentKinds

`extensions/text-editor/writing/DocumentKinds.js`

What changes with the kind of document: story, CV or general. Each kind names its entity kinds (character, place, group, object... for a story; employer, role, skill, project... for a CV), and the words the section, biography and summary passes use.

## Methods

- `of(id)`: the kind, the general kind for an unknown id.
- `isKnown(id)`, `list()` (`[{ id, label }]` for the page's picker), `IDS`, `DEFAULT` (`general`).
- `vote(guesses)`: the kind most sections guessed; ties and no guesses give `general`.

## Check wording (2026-12-23)

Every kind has `check: { label, against, empty }`: the name of the selection menu's check ("Check against the story" for a story, "Check against the rest" otherwise), what a passage is compared on (names, looks, relationships and the order of events for a story; dates, titles and numbers for a CV), and what to say when nothing contradicts. Used by [WritingActions](WritingActions.md).
