# CheckResult

`extensions/personal-hub/assistant/models/CheckResult.js`

The outcome of one run of a check: healthy, or failing with a title, the severity it claims and the evidence, or the check itself errored (error says why); and when it ran.

## Fields

- `checkId`: `requiredText()`
- `status`: `oneOf(CheckStatus)`
- `title`: `text()`
- `severityClaim`: `optionalOneOf(Severity)`
- `evidence`: `listOf(Evidence)`
- `error`: `text()`
- `ranAt`: `time({ required: true })`
