# SourceTagger

`extensions/personal-hub/assistant/signals/SourceTagger.js`

Source tagging (workstream I): the user marks a source as a machine signal on the spot ("this channel is an exception feed for this context", "this sender is an uptime alert"), so its items arrive as Monitor, Platform or ScheduledTask items instead of a person's messages. The first time an untagged source sends something that looks automated, the assistant offers the tag once.

See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen):
  tagFor(sourceKey) -> SignalSourceTag | null
  tag({ sourceKey, sourceKind, contextId?, system?, label? }) -> SignalSourceTag: creates or edits. Emits
    SourceTagged { tag }.
  untag(sourceKey) -> boolean
  list() -> SignalSourceTag[]
  looksAutomated(item) -> boolean: rules only (no-reply senders, alert wording, a bot in a channel).
  offerTag(item) -> RulingRequest | null: asks once per source (kind SourceTag, delivery Boundary, dedupeKey
    'source-tag:<sourceKey>', requestedBy Signals); null when tagged, asked before, or not automated-looking.
Never: tags a source without the user.
```

## Construction

`constructor({ tags, requests, bus, now = () => new Date(), items = null })`: tags: SignalSourceTagRepository; requests: RulingRequestService; bus; now(); items: InboundItemRepository, optional, for the earlier items of a source (the templated-text rule needs them; without it that rule is off).

## Behaviour

- **Keys.** A key is lowercased before it is checked ([SourceKey](../models/SourceKey.md)); a bad key throws.
- **Editing.** `tag` on a key already tagged edits that tag in place (same id and createdAt). It also takes `signalNature` (added by I); left out, the tag reads the default nature of its kind (Monitor: Events; Platform and ScheduledTask: State; see [SignalSourceTag](../models/SignalSourceTag.md)).
- **Looks automated** when any of [AutomatedSourceSignals](AutomatedSourceSignals.md) gives a reason. A sender the Hub knows as a contact counts only by an automated address: a person who pastes a stack trace is never asked about.
- **The offer** is one question, asked at a boundary: "Messages from <label> look automated: <reasons>. Treat them as a machine signal?" with the answers

  | id | label | tags as |
  |---|---|---|
  | `state` | Alerts when something is down | Monitor, State |
  | `events` | A feed of errors or log lines | Monitor, Events |
  | `platform` | Notices from a platform or provider | Platform, State |
  | `person` | No, a person | nothing |

  `state` is pre-selected when the item's words state a condition ([AlertWording](AlertWording.md)), otherwise `events`. A text input "System it speaks for" comes with a guess from the source's name (`#checkout-exceptions` gives `checkout`). Links carry `itemId`, `sourceKey` and `contextId`. It is never asked again for that source once it was asked, whatever the answer (the RulingRequestService's settled dedupe key), and not while one is open. A scheduled job is tagged from the settings section, not from this question.
- **The answer.** `handleRuling(request)` tags the source with the chosen kind and nature, the item's context and the typed system, and returns the tag; `person`, or a ruling some other workstream asked, returns null.

## Methods

- `tagFor(sourceKey)`
- `tag({ sourceKey, sourceKind, signalNature, contextId, system, label })`
- `untag(sourceKey)`
- `list()`
- `looksAutomated(item)`
- `reasonsFor(item)`: the plain reasons it looks automated (empty: it does not).
- `offerTag(item)`
- `handleRuling(request)`: for RulingAnswered.
- `static labelOf(sourceKey)`: `#billing-errors on slack`.
- `static systemGuess(sourceKey)`: the source's name without feed words (alerts, errors, exceptions, logs, ...), or ''.
