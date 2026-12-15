# ReportValidator

`extensions/personal-hub/assistant/signals/ReportValidator.js`

Checks and cleans a report a caller sends to the reporting entry point before anything is stored: a title, bounded text, web links only, a known severity and machine kind, a believable time, and at most a handful of evidence entries and counts. A bad report is refused with a plain reason (code `INVALID`); nothing a caller sends is trusted as is.

## Rules

- `title` required, at most 200 characters.
- `severityClaim` one of Severity (default SuspectedOutage); `sourceKind` a machine kind (default the reporter's; Person is refused).
- `contextId` and `system` default to the reporter's; ids at most 100 characters, system 120.
- `evidence`: at most 20 entries, each a string or `{ text, source, url }`; text at most 2000 characters, source 120, url 2000 and `http` or `https` only. They become Report evidence.
- `counts`: at most 10 `name: number` pairs, filed as one evidence line `a: 1, b: 2`.
- `observedAt`: an ISO time no more than 5 minutes ahead and no more than 7 days old; default now.

## Methods

- `static clean(report, reporter, now)` -> the SignalReport's fields; throws an Error with `code` `INVALID`.
- `static trimEvidence(entries)`: the same bounds for a check's evidence.
