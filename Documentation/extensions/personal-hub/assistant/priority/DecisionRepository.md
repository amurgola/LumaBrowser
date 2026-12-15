# DecisionRepository

`extensions/personal-hub/assistant/priority/DecisionRepository.js`

Plain queries over hub_assistant_decisions: every decision made (a re-evaluation adds one that supersedes the last), the newest for an item, whether a later decision replaced one, and the correction the user applied to one.

Table: `hub_assistant_decisions`, rows as `PriorityDecision`. The `contact_id`, `context_id` and `message_kind` columns were added by workstream A (what a correction is scoped to).

## Methods

- `latestFor(itemId)`
- `historyOf(itemId)`: Every decision of one item, oldest first.
- `decidedSince(since, limit = 200)`: Decisions made at or after since, newest first.
- `isSuperseded(id)`: Whether any decision names this one as the decision it supersedes (possibly a decision about another item of the same incident). A replaced decision is dead everywhere: the debrief, the digest and ItemFlow ask this.
- `markCorrected(id, direction)`
