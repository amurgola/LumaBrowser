# SourceReader

`extensions/personal-hub/assistant/signals/SourceReader.js`

Reads a person's message at its source when the notification did not carry it, so correlation and triage judge what
was written and not a line saying that something arrived. A mail notification carries a subject at most (Proton:
"New email received" with `From: Dana Cole - glitch?`; Gmail: the sender's name with the subject), so before this the
model honestly answered "no content included" and every card said "New email received".

## Which items are read

`wants(item)` is true for a person's message (`sourceKind` Person) with a feed item behind it (`threadId`), never read
before (`sourceReadAt` null), and either

- a mail: the Hub's mailbox reader handles its feed item (`isMail(threadId)`, wired from
  [HubService](../../HubService.md)`.readsMail`), always; or
- any other conversation whose notification carried no message text at all (empty `content`).

A chat whose notification already carried the text is never read: a hidden read may mark it read in the chat app,
which the user has not allowed. Machine items and reports are never read this way.

## What a read does

`read(item)` asks the Hub's reader (`read(threadId)`, wired from `HubService.snapshotThread`, see
[ConversationReader](../../snapshot/ConversationReader.md)) with a time limit (`TIMEOUT_MS`, 20 seconds, injected for
tests). Only a fresh snapshot of the message itself counts: scope `mail` (the opened mail) or `conversation` (the
conversation at its own address); a glance at the tab the item came from (scope `tab`, what the reader falls back to
when it may not open the mail) or an older reading does not. On success the item's stored content becomes the
notification's own line, a blank line, then what was read, clipped to `ItemIntake.MAX_CONTENT`, and `sourceReadAt` is
set; the updated item is returned. A read that fails, times out, is refused or brings nothing returns the item as it
was (a thrown error goes to `onError`); it never rejects.

The Hub's reader keeps a reading per feed item and hands it back while the item has no new activity. That kept
reading may be an earlier glance at the tab (taken when the mail could not be opened, or by the summaries before the
assistant asked). So when the answer is not the message itself and its `takenAt` is from before this read began, the
reader is asked once more with `{ force: true }` (`_readFresh`); a glance taken by this very read is not tried again.
Both calls share the one time limit.

The user's switch "Let the model ask for more from the source" (`summary.sources`) is respected through the reader:
with it off the reader does not open mail, so the item goes on unread. No setting of its own. Opening a mail marks it
read in the mailbox, as the switch says.

Triage summaries, card bodies, task descriptions and correlation all read `item.content`, so they rest on the mail
once it was read.

## Wiring

Built by [AssistantServices](../AssistantServices.md) (`read` and `isMail` from the Hub's `readSource` and `readsMail`,
or the test seam `seams.source`). [ItemFlow](../ItemFlow.md) reads on ItemReceived before it queues correlation, outside
the serial correlation queue, so one slow read never holds up other items. [HeldSourceCatchUp](HeldSourceCatchUp.md)
reads held items once after launch.

## Methods

- `wants(item)` -> whether item is one to read.
- `read(item)` -> Promise of the item as it now is.
