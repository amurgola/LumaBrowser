# SignalReportRoute

`extensions/personal-hub/assistant/signals/SignalReportRoute.js`

The REST door of the reporting entry point: `POST /api/hub/assistant/report`. A registered reporter sends its own token and a report; the answer says whether it was filed as a new report or folded into one it repeats. The reporter's token is its credential, so integration mounts this before the Hub's inbound-token guard.

## Request

- Token in the header `X-Hub-Reporter-Token: hubsig_...` or `Authorization: Bearer hubsig_...`.
- JSON body: the report, `{ title, severityClaim?, system?, contextId?, sourceKind?, evidence?, counts?, observedAt? }` (see [ReportValidator](ReportValidator.md)).

## Answers

| Status | Body |
|---|---|
| 201 | `{ success: true, reportId, itemId, repeated: false }` |
| 200 | `{ success: true, reportId, itemId, repeated: true }` (folded into an earlier report) |
| 401 | `{ success: false, error }`: unknown or revoked token (code `UNREGISTERED`) |
| 400 | `{ success: false, error }` with the plain reason (code `INVALID`) |
| 500 | `{ success: false, error: 'The report could not be filed' }` (the cause is logged, never sent) |

## Construction

`constructor({ intake })`: intake: [SignalIntake](SignalIntake.md).

## Methods

- `mount(router)`: adds `POST /assistant/report` to the Hub's router (mounted at `/api/hub`).
- `static tokenOf(headers)`: the token from either header, or '', read by [CredentialReader](../../../../core/shared/auth/CredentialReader.md) from `SOURCES`.
- `static SOURCES`: `X-Hub-Reporter-Token`, then the Bearer header; the first one present wins.
