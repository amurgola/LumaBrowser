# CardInput

`extensions/personal-hub/assistant/models/CardInput.js`

The typed input a card or ruling request asks for alongside its choices: a time, a duration in minutes, a short text or a choice among options, with a label, a placeholder and a suggested value (a check-back time scaled to severity, for example).

## Fields

- `kind`: `oneOf(CardInputKind)`
- `label`: `text()`
- `options`: `listOf(CardAction)`
- `placeholder`: `text()`
- `suggested`: `optionalText()`
