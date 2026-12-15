# DigestService

`extensions/personal-hub/assistant/pulse/DigestService.js`

Quiet digests (workstream F): at each slot of the user's digest times, one ranked summary of what was decided Digest since the last slot (and, when no session runs, what was held for a debrief), shown in the Hub's digest area and pushed to the devices that receive digests. A digest is something to read, never a prompt; an empty slot sends nothing.

Filled in by workstream F. See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; F fills in this class):
  build(slotAt) -> Promise<Digest>: entries from the Digest decisions since the previous delivered slot, plus
    debrief.releaseToDigest() when no session is running; ranked (severity, priority contact, context order);
    state Empty when there is nothing. One digest per slot (building a slot again returns the stored one).
  deliver(digestId) -> Promise<Digest>: an Empty digest is not delivered. Marks it shown in the Hub, pushes a
    PushMessage (kind Digest) through DevicePush to the devices that receive digests, records deliveredTo, emits
    DigestDelivered { digest }.
  current() -> Digest | null: the last delivered digest.
  list({ limit? }) -> Digest[]: delivered digests, newest first.
Never: delivers an empty digest, asks a question, or drops an entry.
```

## Construction

`constructor({ digests, decisions, items, debrief, focus, push, settings, contacts = null, contexts = null, bus, now = () => new Date() })`: digests: DigestRepository; decisions: DecisionRepository; items: InboundItemRepository; debrief: DebriefService; focus: FocusSessionService; push: DevicePush; settings: AssistantSettingsRepository; bus; now().

Added by F (optional): contacts: ContactPriorityService (`isPriority`) and contexts: ContextService (`list`, in the user's order), for the ranking. Without them those parts of the ranking are skipped.

## Methods

- `build(slotAt)`
- `deliver(digestId)`
- `current()`
- `list(options)`

## What goes in

The candidates are the newest decision per item with outcome Digest, not superseded by any later decision (`DecisionRepository.isSuperseded`, which also catches a re-decision about another item of the same incident), that is newer than the previous delivered digest (the earlier of its slot and the time it was built) and was not carried by one of the last 5 delivered digests, plus `debrief.releaseToDigest()` when no session runs (debrief-bound items with no session go to the next digest). One entry per item. Entries are ranked: problems (Degraded or more severe) first, then a priority contact's, then severity, then context order, then oldest first. Each entry is `{ itemId, decisionId, taskId, threadId, contextId, contextName, contextColor, title, line, rank }` (the item's conversation, so a line about a message opens it; the context's name and colour as they were when the digest was written, for the chip); line reads `Sender: Title. Content` (just `Sender: Content` when the text already holds the title, as it does when the title is a message's first sentence), whitespace collapsed and clipped to 160 characters.

## Delivery

Only a Pending digest is delivered. The push has the title `Digest, HH:MM` in the user's zone (no counts), the first 6 lines and `More in the Hub.`; DevicePush refuses it in the quiet night, which is recorded in deliveredTo while the digest still counts as shown in the Hub.
