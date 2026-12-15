# HeldItemCard

`extensions/personal-hub/assistant/debrief/HeldItemCard.js`

The Debrief card of one held item shown at a boundary: who and what it is, the question it asks, the evidence triage gathered (collapsed on screen), why it is placed where it is, and its allowed answers as one-tap actions (the first is primary). Silent and delivered at the boundary; carries the one-tap correction when the item has a decision.

## Methods

- `static build({ id, entry, rank, why, at })`: StageCard fields for an entry of [HeldEntries](HeldEntries.md).
  - `title`: the sender (contact name, else the item's sender name) and the item's title, clipped to one line ("Dana Cole: glitch?"). A title that only repeats the sender's name ([SpokenTitle](../signals/SpokenTitle.md)`.sameName`) reads "Message from Dana Cole", so "Dana Cole: Dana Cole" cannot happen.
  - `lines`: the held item's prompt, then triage's summary (or the item's content) when there is one. A summary that opens with the item's title (the rules read title and text together) keeps only what follows, since the title is already the heading; one that is only the title adds no line. (The first live run showed "Nightly backup ran slow The backup took three hours instead of one" under that same title.) An entry standing for its whole conversation (`entry.covers`, `COVERS_EARLIER` or `COVERS_LATER`, set by [DebriefService](DebriefService.md)) ends with one line: "Earlier messages in this conversation are covered here too." (or "Later ..." when a more severe earlier message stands). No count.
  - `evidence`: the triage's evidence; `why`: the ranking's line.
  - `actions`: the allowed answers with plain labels (Make it a task, Mark important, Dismiss, Block sender, Hand it off).
  - `links`: `debriefItemId`, and `itemId`, `decisionId`, `incidentId`, `taskId` when known; `correction` when `decisionId` is set.
  - Boundary, sound None, `rank` as given, `dedupeKey` `debrief:<debriefItemId>`.
