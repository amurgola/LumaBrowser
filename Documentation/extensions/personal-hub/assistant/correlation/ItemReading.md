# ItemReading

`extensions/personal-hub/assistant/correlation/ItemReading.js`

The structure correlation can read in an inbound item without a model: who sent it, which people and system it names, whether it reads as a problem, its significant words, and the signature a split correction remembers. Both correlation judgements' rules ([MatchIncidentJudgement](../judgement/MatchIncidentJudgement.md), [AssessScopeJudgement](../judgement/AssessScopeJudgement.md)) and the [Correlator](Correlator.md) read items through here. Plain static functions; no state.

## Methods

- `isMachine(item)`: any source kind but Person.
- `statesCondition(item)`: a machine item that states the condition of a system: signal nature State, or a `severityClaim` of ConfirmedOutage or SuspectedOutage. It mirrors triage's `MachineSignal.provesOutage` without importing it. Only such an item can confirm an outage or show that a failure reaches everyone.
- `claimsOutage(item)`: a machine item whose `severityClaim` is ConfirmedOutage or SuspectedOutage; it proves an outage by itself.
- `nature(item)`: State or Events for a machine item (one without a stated condition is an event), null for a person; for the model's brief.
- `looksLikeProblem(item)`: a machine report always; a person's message when its title or content has problem words (down, broken, error, failing, rejected, cannot log in, slow, unavailable, ...), unless it is a vendor's notice about the user's own account (`NOTICE_PATTERN`: "your payment", "your card", "your subscription", "your order", "your invoice", "your receipt", "your bill", "your plan", "your account", "your membership", "your renewal", "your delivery", a receipt, "unsubscribe", a newsletter). "Action Required: your payment has failed" is a bill to settle, not a broken system (added by R1 after the first real loop opened an incident for one).
- `text(item)`: title and content.
- `senderKeys(item)`: a person's merged contact (`contact:<id>`), handle and the handle's local part; empty for a machine item.
- `namedKeys(item)`: the people an item names: e-mail addresses and "user x" / "account x", with local parts.
- `affectedKeys(item, knownKeys)`: who the item shows as affected: the users a machine report names, or the sender of a person's message that reports a problem or that an earlier report already named.
- `overlaps(left, right)`: whether two key sets share a key.
- `terms(itemOrText)`: lower-case words of four letters or more, without common words and generic failure words.
- `system(item)`: the affected system, trimmed and lower case.
- `who(item)`: who or what sent it, in words.
- `line(item, max)`: one line of what it says: the title, then what the content adds; a content line that only repeats the title (a mail notification's `From: sender - subject`) is left out ([SpokenTitle](../signals/SpokenTitle.md)`.newLines`), so a mail read at its source reads "glitch?: The export page is blank." in incident summaries, task descriptions and the model's briefs.
- `signature(item)`: "the same kind of item" for a split: the same feed (machine) or the same person, about the same system.
