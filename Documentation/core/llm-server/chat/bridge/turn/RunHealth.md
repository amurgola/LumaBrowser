# RunHealth

`core/llm-server/chat/bridge/turn/RunHealth.js`

One run's health tally and usage figures.

## Methods

- Fields: `repetitionAborted`, `offFormatCalls`, `offFormatShapes`,
  `lengthCutCompletions`, `missingArgCalls`, `lastUsage`, `lastTimings`,
  `turnTotals`.
- `noteOffFormat(shape)`, `noteMissingArgs()`.
- `watchToolLoop(monitor)`: the run's [ToolLoopMonitor](../../ToolLoopMonitor.md);
  its `report()` becomes `toolLoop` in `doneFields` (omitted if none or it throws).
- `noteCompletion(completion)`: counts a repetition stop and a length cut;
  returns whether it was cut.
- `onUsage(usage)`, `onTimings(timings)` (sums `predicted_n`, `predicted_ms`,
  `prompt_n`, `prompt_ms`, `completions`).
- `charsPerSecond()`: the turn's decode speed as characters per second
  (`predicted_n / predicted_ms` times `TokenEstimator.CHARS_PER_TOKEN`), or
  null before any timings; the pace [TextDrip](TextDrip.md) replays at.
- `doneFields(result)`: the `onDone` payload `{ finishReason: 'stop', answered, usage,
  timings, turnTimings (with predicted_per_second), iterations, stopReason,
  offFormatCalls, offFormatShapes, lengthCutCompletions, missingArgCalls,
  overflowRecoveries, toolLoop }`. `answered` is true when the run ended on the
  model's own final answer (`result.finalResponse`), false when the visible reply is a
  fallback (a run out of steps or one the model never answered); the plan's
  end-of-reply clear reads it ([PlanTool](../../plan/PlanTool.md)).
