# RulingRequestService

`extensions/personal-hub/assistant/debrief/RulingRequestService.js`

The questions the assistant cannot proceed without (workstream D owns them beside the debrief, since both are questions to the user and P4 caps their fatigue): may I reply to this new person, when to check back on a hand-off, an overdue hand-off, a resurfaced task, is this source a machine, was this split or merge right, how to settle a collision. Any workstream asks; the answer goes back to whoever asked.

Built by workstream D. See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; D fills in this class):
  ask(request) -> RulingRequest: request is a RulingRequest (or its fields; id and requestedAt filled in when
    missing). An open request with the same dedupeKey is returned instead and nothing new is shown. Enqueues one
    StageCard (kind Ruling, producer Debrief, links.rulingRequestId): delivery Now with the Ruling sound, or
    Boundary and silent. Emits RulingRequested { request }.
  answer(requestId, { answerId, value? }) -> RulingRequest: answerId must be one of its answers (or 'input' when
    it has an input; value carries the typed input). Emits RulingAnswered { request }; the workstream named in
    request.requestedBy acts on it.
  withdraw(requestId) -> RulingRequest: the asker no longer needs it; its card is withdrawn.
  listOpen() -> RulingRequest[]
  settled(dedupeKey) -> RulingRequest | null: the answered request with that key (so a question is asked once).
  handleCard({ card, actionId, input }): the answer picked on a Ruling card.
  atBoundary({ kind }) -> RulingRequest[]: kind is a BoundaryKind; integration calls it on BoundaryReached, before
    the debrief. Brings out the open questions waiting for a boundary, a few at a time (questions that cannot be
    put off first, then oldest first), and returns the open questions asked at this boundary; an empty list when
    nothing waits. Never emits RulingRequested again and never stacks a second card for one request.
Never: asks the same open question twice, or decides the answer itself.
```

## How it behaves

- **Asked once.** `ask` with a `dedupeKey` that has an open request returns it; one that was already answered returns the answered request (state Answered, its `answerId` and `answerValue`), with no card and no event, so a settled question is not asked again. A withdrawn request does not count: the question may be asked anew. Askers must therefore make the key name the exact question: `reply-permission:<contactId>` is asked once per person for good; a resurfaced task that may be parked and come back again should carry its resurface time in the key (`resurfaced:<taskId>:<resurfaceAt>`).
- **Delivery.** A Now request gets its card at once with the Ruling sound. A Boundary request is silent and waits for the boundary (the stage keeps it invisible while a session works; while Idle it shows at once, silently).
- **Capped per boundary (P4).** At most `BOUNDARY_CAP` (3) Boundary questions hold a card at once (a live Now card counts too). Further questions are stored, open and without a card, and `atBoundary` brings them out in turn: questions that cannot be put off first, then oldest first. Ruling cards come before Debrief cards on the screen (`StageCardKind` order) and do not count against the debrief cap, so one boundary asks at most 3 questions and shows at most `debriefCap` held items.
- **Text typed beside a picked answer.** The focus screen sends what is in a card's Text box along with whichever answer is picked. A request with a Text input keeps that text as `answerValue` beside the picked `answerId` (the system a tagged source speaks for, typed before choosing what kind of source it is); an empty box stores null and never fails the pick. Time, Duration and Choice inputs are stored only for the `input` answer.
- **Putting a question off.** A request is `dismissable` unless it says otherwise; its card then also offers "Not now" (`notNow`), which closes the card and leaves the request open for the next boundary (no RulingAnswered). A request with `dismissable: false` (a resurfaced task: an answer or a new time) offers only its answers and its input. Any resolution of the card that is not one of its answers (including a stage that closes it without one) leaves the request open in the same way; nothing is lost.
- **Typed answers.** `answer(id, { answerId: 'input', value })` checks the value by the input's kind and stores it as text: Time as an ISO time, Duration as whole minutes above 0, Text trimmed and not empty, Choice as one of its options' ids. A request without an input refuses `input`.
- **Answering** through `answer` (another route than the card) withdraws the request's live card. `answer` and `withdraw` refuse a request that is not open.
- **A restart.** Requests are stored in `hub_assistant_ruling_requests`, each with the id of its live card (`cardId`, cleared when the card closes). `answer` and `withdraw` take the stored card back, so they work across a restart. `handleCard` finds the request from `card.links.rulingRequestId`. The first `atBoundary` after a restart raises the open requests again, up to the cap: each card carries `dedupeKey` `ruling-request:<id>`, so the stage replaces a card that survived instead of stacking a second one; a stored card beyond the cap is taken back until its turn comes. Nothing is asked twice: RulingRequested is emitted only by the first ask.

## Construction

`constructor({ requests, stage, bus, now = () => new Date() })`: requests: [RulingRequestRepository](RulingRequestRepository.md); stage: StageService (C); bus: AssistantEventBus; now().

## Methods

- `ask(request)`, `answer(requestId, { answerId, value })`, `withdraw(requestId)`, `listOpen()`, `settled(dedupeKey)`, `handleCard({ card, actionId, input, withdrawn })`, `atBoundary({ kind })`: the contract. `atBoundary` returns the requests asked at this boundary in asking order.

## Wiring

See the Wiring section of [DebriefService](DebriefService.md): construction, `CardResolved` for cards with `links.rulingRequestId`, and the `BoundaryReached` order.
