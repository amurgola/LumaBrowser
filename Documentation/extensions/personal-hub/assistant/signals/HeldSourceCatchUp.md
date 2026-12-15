# HeldSourceCatchUp

`extensions/personal-hub/assistant/signals/HeldSourceCatchUp.js`

Once after launch, brings what was stored before items were read at their source and titled by what they say in line
with how they are taken in now. [AssistantRuntime](../AssistantRuntime.md) runs it as one flow step when the assistant
starts.

1. Titles. Every person's item received in the last 30 days (`TITLE_LOOKBACK_MS`, at most 1000) and never read at its
   source is titled again through [SpokenTitle](SpokenTitle.md) from its stored title, sender, conversation and
   content; an item stored as "New email received" (or with only its sender's name) takes its subject. When the item
   has a task (`taskId`) whose title is still the item's old title word for word (as given, or as
   [TaskTitle](../TaskTitle.md) made it), the task is renamed to the new title through the board's
   `updateTask`, so the board redraws. A task the user renamed is left alone.
2. Held items. The items behind every held or shown (unanswered) debrief entry that [SourceReader](SourceReader.md)
   wants and never read are read once. When the read brought the message, the item is triaged again through
   `TriageService.retriage(itemId, { newItem, incident })` (the item's incident when it has one), the existing
   re-triage path: [ItemFlow](../ItemFlow.md) decides again with the old decision superseded, the held entry takes
   the new decision (one entry, see [DebriefService](../debrief/DebriefService.md)) and any live card of the old
   decision is withdrawn, so the next boundary shows the card rebuilt from what was written. A read that failed is
   not tried again until the next launch (nothing is stored about it).

A failure on one item (a board that refuses, a reader that throws) is reported to `onError` and the rest go on.

## Constructor

`{ items, debrief, reader, triage, incidents?, tasks?, board?, now, onError }`: InboundItemRepository,
DebriefRepository, SourceReader, TriageService, IncidentRepository, AssistantTaskStore (for `get`), the Hub's
BoardService (for `updateTask`).

## Methods

- `run()` -> Promise of `{ retitled, read }` (counts, for the log and tests).
