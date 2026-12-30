# BasicSuites

`extensions/model-testing/basic/BasicSuites.js`, `extensions/model-testing/basic/<id>/tasks.json`

The basic test suites: short single-skill checks that take a minute or two each, next to
the long [compatibility gambit](../gambit/CompatibilityGambit.md). Each is a
[TaskSuite](../suite/TaskSuite.md) over one folder of task files.

## Suites

| id | Label | Tasks | Groups |
| --- | --- | --- | --- |
| `math` | Math | 13 | Arithmetic, Fractions and percent, Word problems |
| `json` | JSON formatting | 11 | Exact output, Structure and types, Extraction and repair |
| `logic` | Logic and reasoning | 12 | Deduction, Sequences and puzzles, Trick questions |
| `reading` | Reading and extraction | 10 | Finding facts, Extraction, Staying with the text |

All are `quick` (ticked when the tab opens), last `1 to 3 minutes` and store their grades
under `ext.model-testing.results.<id>`.

## Methods

- `BasicSuites.DEFINITIONS` the four [TaskSuite definitions](../suite/TaskSuite.md), in
  display order.
- `BasicSuites.create({ llmServerService, chatRouter })` the suites this app can grade.

## Task files

The [GoldenSet](../../../core/llm-server/eval/GoldenSet.md) shape the gambit uses, graded on
`finalAnswer` only (no tool is required or forbidden, so a model may compute with a tool
when it has one):

- math, logic and reading use `regex` and `contains`. A number is matched as a whole number
  (`3,196` or `3196`, never the `196` inside `31960`).
- A task that asks for "just the name" or "just the number" accepts the bare answer or a
  short sentence that holds it and none of the other candidates (`Cy owns the dog.` passes,
  a reply that also names Ana or Ben does not). A 9B model answered that way on 2026-12-30
  and a bare-word matcher failed its correct answers. Yes/no questions and `math-compare`
  ask for the answer first and are matched at the start of the reply.
- JSON tasks use the `json` spec of
  [JsonAnswerCheck](../../../core/llm-server/eval/JsonAnswerCheck.md): valid JSON, only the
  JSON, and the value, keys or field types asked for.
- `json-follow-up` and `read-follow-up` are two-turn tasks.
- Every task carries `_ideal` (a sample right answer) and `_wrong` (a sample wrong one), one
  per turn. They are never sent to the model: the unit test scores them, so a typo in a
  matcher cannot ship a task no model can pass or one every model passes.

To add a task, add it to the suite's `tasks.json` with both samples. To add a suite, add a
definition here and a folder of task files; it shows as one more tick box.

## Why

- The gambit answers "can this model do LumaBrowser's whole job" and takes 30 to 60
  minutes. These answer one narrow question each in a minute or two, so a model can be
  screened before the long run is spent on it.
- `needsCore` on the JSON suite: this add-on installs on its own and can meet an app older
  than itself. A scorer that does not know the `json` matcher would skip it and pass every
  task, so the suite is left out there instead of grading 100%.
