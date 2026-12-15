# CheckCatalog

`extensions/personal-hub/assistant/signals/CheckCatalog.js`

The kinds of check there are and how the user's settings become running checks: every file in `signals/checks/` whose class extends [Check](Check.md) and names a TYPE is a kind, so a new kind is one new file, and each entry of `AssistantSettings.checks` names its type and what it reads. A broken entry is reported, never thrown.

## Construction

`constructor({ directory = signals/checks, tools = {} } = {})`: directory: where the check files are (tests point it at a fixtures folder); tools: what a check may use, `{ fetch, callTool }`.

## Methods

- `types()` -> a Map of TYPE to the Check class.
- `kinds()` -> `[{ type, label, fields: [{ key, label, placeholder, required }] }]`, sorted by label: what the settings section offers, from each kind's `LABEL` and `FIELDS`.
- `build(entries)` -> `{ checks, problems: [{ id, reason }] }`. An entry is refused when it is not an object, its id is missing or not 1 to 80 of letters, digits, `.`, `_`, `-`, the id is used twice, its type is unknown, a field the kind marks required is empty ("<label> is needed"), or its constructor throws (the kind's own plain reason).
