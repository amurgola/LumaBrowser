# MatchIncidentJudgement

`extensions/personal-hub/assistant/judgement/MatchIncidentJudgement.js`

The MatchIncident [Judgement](Judgement.md) (workstream J): is a new item about a problem already open (or a task already on the board), and does it read as a problem at all? The [Correlator](../correlation/Correlator.md) asks it through [AssistantModel](AssistantModel.md) for every new item, with the candidates already filtered by the user's split corrections.

Input `{ item, candidates: [{ incident, items }], tasks: [{ task, items }], fromDelegate? }` -> `{ incidentId, taskId, reason, isProblem, affectedSystem }` (both ids null: no match). `isProblem` and `affectedSystem` are keys beyond the contract's three; `fromDelegate` says the sender was handed these tasks.

## The rules (no model)

Structure only; the first rule that finds a candidate wins, candidates most recently seen first. A candidate in another context never matches (an item or incident with no context agrees with any).

1. **Conversation**: the item's thread is the thread of an attached item.
2. **Feed**: a machine item from the same feed about the same system as an attached item.
3. **System**: the item's affected system is the incident's or an attached item's.
4. **Person** (open incidents seen within `PROXIMITY_MS`, 60 minutes): the sender is named in an attached item or sent one.
5. **Content** (open, within 60 minutes, and the item reads as a problem): it shares a significant word with the incident, or it names no system and is the only open problem in reach. An item that names its system is matched by words only to an incident whose items name no system: a shared word ("three", "slow") never joins a report about backups to an open problem about orders (found in the first live run, where exactly that happened).

A resolved candidate (offered only within the Correlator's reopen window) matches through rules 1 to 3 only. A task matches by conversation; with `fromDelegate` also by its title words when exactly one task shares them. `isProblem` is [ItemReading](../correlation/ItemReading.md)`.looksLikeProblem`.

## The model

What `isProblem` means (tightened by R1): true only when the item reports something broken, failing or unavailable in a system or service the person works on or is responsible for. The prompt says so, and that a bill, a payment, renewal or subscription notice (even "your payment failed"), a receipt, an order or delivery update, a newsletter, an account notice from a vendor, an invitation or a plain question is not a problem. The JSON shape is unchanged. A false `isProblem` means the Correlator opens no incident and puts no task on the board.

`messages` sends the new item, every candidate with its signals (who, kind, when, system, one line, conversation) and the tasks, and asks for the JSON above. `parse` reads the last JSON object of the reply; an incident or task id it was not given, or a missing `reason` or `isProblem`, makes the answer unusable, so the rules answer.

## Methods

- `kind`: `MatchIncident`.
- `messages(input)`, `parse(text, input)`, `fallback(input)`, `label()`.
