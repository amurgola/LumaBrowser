# Evidence

`extensions/personal-hub/assistant/models/Evidence.js`

One piece of evidence behind a triage result or an incident: where it came from, what it says, a link and when.

## Fields

- `kind`: `oneOf(EvidenceKind, 'Note')`
- `source`: `text()`. who or what produced it (an investigator id, a reporter name, a sender)
- `text`: `text()`
- `url`: `text()`
- `at`: `time()`
