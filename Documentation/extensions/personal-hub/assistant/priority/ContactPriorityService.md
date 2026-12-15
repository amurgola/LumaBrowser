# ContactPriorityService

`extensions/personal-hub/assistant/priority/ContactPriorityService.js`

The one priority checkbox per contact (workstream A): set by the user, or inferred from the Hub's context (the contact's title, which context they belong to, how the user relates to it) and shown with its reason so it can be corrected (P9). The flag is a weight, never a decision.

Inference uses the [InferContactPriority](InferContactPriority.md) judgement (a model when one is loaded, rules otherwise: a leadership title at one of the user's contexts, or a boss, manager or partner tie to the user). `infer` checks the flag again after the model answers, so a flag the user set meanwhile is never overwritten. Events are emitted only when the flag or the reason changed. Wiring is on the [PriorityEngine](PriorityEngine.md#wiring) page. See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; A fills in this class):
  get(contactId) -> Contact | null
  isPriority(contactId) -> boolean: true only when the flag is set to true (by the user or inference).
  setByUser(contactId, isPriority) -> Contact: isPriority true, false or null (back to unset); source User.
    Emits ContactPriorityChanged { contact }.
  infer(contactId) -> Promise<Contact>: asks AssistantModel with the InferContactPriority judgement (rules answer
    without a model); never overrides a flag the user set; source Inferred with the reason. Emits
    ContactPriorityChanged { contact } when the flag or reason changed.
  inferUnset({ limit? }) -> Promise<Contact[]>: infer() for contacts still unset.
Never: adds a second flag, a rank or keywords; overrides the user.
```

## Construction

`constructor({ contacts, model, judgement, people, bus, now = () => new Date() })`: contacts: ContactPriorityRepository; model: AssistantModel; judgement: the InferContactPriority Judgement; people: what the inference reads about a contact, `{ affiliations(contactId), relations(contactId), contexts() }`; bus; now.

## Methods

- `get(contactId)`
- `isPriority(contactId)`
- `setByUser(contactId, isPriority)`
- `infer(contactId)`
- `inferUnset(options)`
