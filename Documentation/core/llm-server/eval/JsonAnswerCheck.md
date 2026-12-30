# JsonAnswerCheck

`core/llm-server/eval/JsonAnswerCheck.js`

Grades a reply that was asked for as JSON. Pure: [TurnChecks](TurnChecks.md) turns each result
into a weighted check when a task's `finalAnswer` has a `json` spec.

## Spec

```
finalAnswer: { json: {
  only?: boolean (default true),        // the JSON must be the whole reply
  equals?: any,                         // the parsed value, compared strictly
  keys?: string[],                      // the object's exact key set, no more and no fewer
  fields?: { [dotted path]: matcher }   // 'user.roles.0'
} }
```

A field matcher is either a plain value the field must equal, or a rule with one or more of
`equals`, `type` (`string`, `number`, `integer`, `boolean`, `array`, `object`, `null`),
`length` (an array's item count) and the [ExpectationMatcher](ExpectationMatcher.md) forms
(`regex`, `contains`, `oneOf`, `gte`, `lte`, `exists`). Every part a rule names must hold, so
`{ type: 'integer', gte: 1, lte: 3 }` is one rule.

## Methods

- `JsonAnswerCheck.results(spec, text)` `[{ name, passed, detail }]`, in this order:
  `answer has valid JSON`, `answer is only the JSON` (unless `only: false`),
  `JSON equals the expected value`, `JSON has exactly the keys a, b`, then one
  `JSON <path> is as expected` per field. A failed value check quotes what came back
  (`got {"year":"1815"}`, cut at 160 characters).
- `find(text)` `{ value, whole }` or null: the whole reply, else one fenced block, else the
  outermost braces or brackets. `whole` is true only for the first.
- `same(actual, expected)` strict deep equality: `30` is not `"30"`, array order matters,
  an object's key order does not.
- `typeOf(value)`, `at(value, path)`, `matches(matcher, actual)`.

## Why

- A regex cannot tell valid JSON from text that looks like it, and the usual failures are
  exactly the ones that need a parser: a trailing comma, single quotes, a number sent as a
  string.
- Finding the JSON and requiring it to be the whole reply are separate checks, so a model
  that wraps a correct object in a code fence loses one check instead of all of them, and
  the report says which.
- A reply with no JSON fails every check the spec asked for, so a task's score keeps the
  same denominator whatever the model sent.
