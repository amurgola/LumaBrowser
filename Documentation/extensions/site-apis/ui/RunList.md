# RunList

`extensions/site-apis/ui/RunList.js`

The Runs history under an endpoint row: the last ten runs, newest first, as `sapiRun` rows.

## Members

- `RunList.ROW`, `RunList.TEMPLATES` (`sapiRun`): status badge (`ok`, `failed` red, `running` amber), a `test`
  badge for test runs, the start time, the duration and, for a failed run, `code: message`.
- `new RunList(invoke)`; `load(endpointId)`: `listRuns(endpointId, 10)` as `{ runsState: 'shown', runs }`, or
  `{ runsState: 'error', runs: [] }` on a failure (the row then shows `Could not load runs.`). No runs shows
  `No runs yet. Click Run to try it now.`
- `RunList.row(run)`: the keyed row (`TimeText.formatTime`, `StatusText.duration`); `RunList.badge(status)`.
