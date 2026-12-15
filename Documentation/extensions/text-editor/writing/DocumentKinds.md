# DocumentKinds

`extensions/text-editor/writing/DocumentKinds.js`

What changes with the kind of document: story, CV or general. Each kind names its entity kinds (character, place, group, object... for a story; employer, role, skill, project... for a CV), and the words the section, biography and summary passes use.

## Methods

- `of(id)`: the kind, the general kind for an unknown id.
- `isKnown(id)`, `list()` (`[{ id, label }]` for the page's picker), `IDS`, `DEFAULT` (`general`).
- `vote(guesses)`: the kind most sections guessed; ties and no guesses give `general`.
