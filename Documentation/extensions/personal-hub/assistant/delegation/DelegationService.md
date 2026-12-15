# DelegationService

`extensions/personal-hub/assistant/delegation/DelegationService.js`

Delegation and waiting-on (workstream K, P12): work handed to someone leaves the active board but stays tracked, and comes back on its own when they answer or when they never do. The assistant never nudges on its own; silence comes back to the user.

The service never sends anything itself: a "reach out for me" hand-off and a nudge go through the reply layer ([ReplyService](../reply/ReplyService.md), purpose `Handoff`), which applies the person's reply policy. Every question it needs answered is a card on the one focus screen ([StageService](../focus/StageService.md)) or a ruling request ([RulingRequestService](../debrief/RulingRequestService.md)); it draws nothing itself.

## Contract

```text
Contract (frozen; K fills in this class):
  suggestCheckBack({ severity, at? }) -> { minutes, at }: short for an outage, long for routine work; the user
    accepts it or gives another time (a CheckBackTime ruling request with a Time input).
  delegate({ taskId, contactId, mode, checkBackAt, message?, severity? }) -> Promise<Delegation>: the task goes to
    Waiting (AssistantTaskStore.markWaiting); ReachOut sends the hand-off through ReplyService (purpose Handoff;
    blocked by policy means the hand-off stays WatchOnly and the user is told on the card). Emits TaskDelegated {
    delegation }.
  noticeReply({ item, result }) -> Delegation | null: on ItemCorrelated, a reply from the delegate about the task
    marks it Answered with the reply, reopens the task, enqueues a card (kind Delegation, Boundary) for the user
    to confirm it is done. Emits DelegationAnswered { delegation, itemId }.
  checkOverdue(at?) -> Delegation[]: waiting ones past their check-back become Overdue, the task reopens marked
    overdue, and one OverdueDelegation card each offers nudge, extend, take over, reassign; delivered Now (with the
    break-in sound) when the underlying decision was Interrupt, else at the boundary. Emits DelegationOverdue {
    delegation }.
  nudge(delegationId) -> Promise<SentReply | null>: only when the user picks it.
  extend(delegationId, checkBackAt) -> Delegation: back to Waiting.
  reassign(delegationId, { contactId, mode, checkBackAt }) -> Promise<Delegation>: closes this one, opens another.
  takeOver(delegationId) -> Delegation: closed, task stays open with the user.
  close(delegationId) -> Delegation: Done. Emits DelegationClosed { delegation }.
  listOpen() -> Delegation[]
  handleCard({ card, actionId, input }): the Delegation and OverdueDelegation card actions.
Never: nudges by itself, lets a hand-off without a check-back time exist, or counts a waiting task against the
debrief or the next-task offer.
```

## How it behaves

- **Two modes, chosen each time.** `WatchOnly`: the user already contacted the person; nothing is sent. `ReachOut`: the hand-off line (the message given, else `AssistantSettings.handoff(taskTitle)`, the user's wording with the task's title) goes out through the reply layer on the channel it picks for that person. When the reply layer blocks it (`NoPolicy`, `NotTold`, `Silent`, `NotAllowedByMode`, `NoChannel`, `SendFailed`) nothing is sent, the hand-off is kept as `WatchOnly` with `handoffBlocked` set to the reason, and a card (kind Delegation, Now, Ruling sound) says at once what was not sent and why, with "I'll tell them, keep watching" and "Take it back". The waiting-on view and the delegate action say the same next to the hand-off.
- **Leaving the board.** `delegate` moves the task to `Waiting` through the task store, so it is off the active board, the debrief and the next-task offer (they read active tasks only). A task has at most one open hand-off; a second `delegate` is refused (reassign instead).
- **The check-back time.** Every hand-off has one, later than now; there is no fixed default. The suggestion comes from [CheckBackSuggestions](CheckBackSuggestions.md) (one table of minutes by severity) for the severity [UnderlyingProblem](UnderlyingProblem.md) reads from the task's items (newest decision first, then triage; the most severe item wins; no items means routine).
- **Asking only for what is missing** (`requestHandOff`, `fromSentence`). The steps, in order: who (a Delegation card, Now with the Ruling sound; see "Who is offered" below); then, when the time is already known but not the mode, how (a Delegation card: "Ask <name> for me", "I've asked <name>, just watch"); otherwise when (a `CheckBackTime` ruling request, Now, not dismissable, with the suggestion pre-filled as a Time input and one-tap answers: both modes with "back by <time>" when the mode is open, else "Back by <time>"; plus "Keep it myself"). The draft travels in the card's or the request's `links`, so nothing is held in memory between the steps. A typed time is read by [TimeWords](TimeWords.md) (an ISO time, minutes, "2 hours", "by 5 pm"); one it cannot read, or one in the past, is asked again.
- **Who is offered.** Only the people the user marked as able to take hand-offs ([HandOffPeople](HandOffPeople.md) over [HandOffPeopleRepository](HandOffPeopleRepository.md)), whatever their kind (the mark is the only filter; an unmarked contact is never a button, only a typed name's result). Order: the person a ruling or triage names (when marked; on a reassign, unless it is the person the hand-off is taken from), then marked people of the task's context, then the other marked people, most recently seen first, at most six buttons, each labelled with [HandOffPeople](HandOffPeople.md)`.labelled` (the name, and where the Hub knows them from only when two share a name). No button is primary unless a ruling or triage named that person, so a guess never sits under the Enter key. The card also has a Text input, "Someone else": a typed name is matched against every contact with [HandOffSentence](HandOffSentence.md)`.candidates` (a full name before a first name). Exactly one match: the hand-off goes on with them and they are marked from then on, and the next card says so in one line ("<Name> will be offered for hand-offs from now on.", at the start of the check-back question's prompt, or as a line on the how card; not said when they were already marked, and not shown when the hand-off completes with no further question). Several: the card comes back with them as the buttons (up to six, none primary) and the one picked is marked. None: the card comes back with the line `Nobody called "<name>" is known yet.` and one more action, "Add <name> as a new person" (the name trimmed and capped at 60 characters, carried in the card's links as `newName`), beside the box and "Keep it myself". Picking it makes a contact of the person kind through `ContactService.create` (confirmed, so the People page lists it), marks them, and the hand-off goes on with them, the next card starting "<Name> was added to your people and will be offered for hand-offs from now on." With no address or policy for them yet, "Ask them for me" comes back as the usual not-sent card ("You have not said yet whether the assistant may write to this person.", with watching and taking it back offered) and "I've asked them, just watch" works. Typing again replaces the offer. An empty box asks again. With nobody marked yet the card has no person buttons, only the box and "Keep it myself", and the line "Nobody is marked for hand-offs yet. Type a name and they will be remembered." A person button wins over any text sent with it. A ruling or triage that names someone still skips the card (as before), whether or not they are marked.
- **Keep it myself.** On the person card, the how card or the check-back question of a new hand-off, the answer is `{ asked: null, keptTaskId }`: nothing is handed off and the task stays on the board as the user's (an item's task was already made). [AnswerFlow](../AnswerFlow.md) then asks [PulseService](../pulse/PulseService.md)`.offerNextTask({ preferTaskId })`, so the focus screen's next-task offer becomes that task with "You kept this one." whenever no session is working (no session, or a break; while one is working, nothing is shown and the task simply stays on the board). "Never mind" on an existing hand-off's question, and keep on a reassign's person card, change nothing and answer null.
- **R12 and scenario 18.** A break-in with the Delegate first action: integration calls `requestHandOff({ taskId or itemId })`. The person defaults to the decision's `delegateTo` (else triage's `neededContactId` when `whoIsNeeded` is Other), so the next and only question is the check-back request whose primary answer reads "Ask <name> for me, back by 9:30 pm". One tap on the break-in plus that answer completes it; the task goes to waiting-on. An item with no task gets one (origin `Item`) through the task store first.
- **The sentence path.** `fromSentence(text, { taskId or itemId })` reads the sentence with [HandOffSentence](HandOffSentence.md) against the Hub's contacts and never falls back to the rubric's person: a missing or ambiguous name asks for the person. A time it names is kept through the later questions. "Let me know immediately" sets `returnNow`.
- **Watching** (`noticeReply`, on ItemCorrelated). The reply must come from the delegate (merged contact), be received at or after the hand-off was asked, and be about the task: correlation's `result.taskId` (or `item.taskId`) equal to the hand-off's task. With no task in the result and no incident, the delegate's only open hand-off is taken to be the one answered; with an incident or another task it is not a reply. The reply is attached to the task, the hand-off becomes `Answered` with the text, the task reopens, and a card (kind Delegation, Boundary, silent) asks "It's done", "Not done, back to <name>" (a new check-back question, then `extend`) or "I'll take it over". An answer never closes the task by itself. The same item noticed twice counts once. A reply after the hand-off went overdue still attaches; its card replaces the overdue card (same dedupe key `delegation:<id>`).
- **Silence** (`checkOverdue`, from the pulse's tick). Waiting hand-offs whose check-back is at or before the tick's time become `Overdue` (stored first, so nothing fires twice, across restarts too; one missed while the app was off fires on the first tick). The task reopens and one OverdueDelegation card offers "Nudge <name>", "Give them until <time>", "Take it over", "Give it to someone else", with a Time input pre-filled with a new suggestion. A reply one second before the check-back has already made it `Answered`, so the overdue path does not fire.
- **The urgency of the underlying problem.** An overdue hand-off is delivered Now with the break-in sound when the newest decision of any item linked to the task was `Interrupt` (re-read at the moment it goes overdue, so a re-evaluation counts), or when the user asked to hear at once (`returnNow`). Otherwise it is delivered at the next boundary, silently, and a routine one waiting there follows the stage's own rules (the next boundary, or at once while idle).
- **The choices on an overdue hand-off.** Nudge sends through the reply layer under the same policy, then waits again until the typed or suggested new check-back; a nudge the layer would not send is not sent and the card comes straight back (Now, Ruling sound) saying why. Extend sets the new check-back and asks nothing else. Take over closes the hand-off and returns the task to the active board. Reassign asks who, then the check-back, then closes the first hand-off and opens a new one with its own check-back (if opening the new one fails, the task returns to the board).
- **Cards stay in step.** The id of the live card about a hand-off is kept on it (`cardId`); a change made elsewhere (the waiting-on view, the delegate action) withdraws it, and answering it releases it.
- **Events** for the work log: TaskDelegated (also for a blocked reach-out, with `handoffBlocked`), DelegationAnswered, DelegationOverdue, DelegationClosed (done, taken over, reassigned). Extend emits nothing.

## Construction

`constructor({ delegations, tasks, replies, decisions, triage, items, requests, stage, contacts, settings, marks, bus, now })`: delegations: [DelegationRepository](DelegationRepository.md); tasks: AssistantTaskStore (G); replies: ReplyService (E); decisions: DecisionRepository (A, read only); triage: TriageRepository (B, read only); items: InboundItemRepository (I, read only); requests: RulingRequestService (D); stage: StageService (C); contacts: the Hub's `ContactService` (`list({ limit })`, `get(id)`, `create({ name, kind })` for a new person; reads `id`, `name`, `contextId`, `affiliations`, `identities`); marks: [HandOffPeopleRepository](HandOffPeopleRepository.md) (who may take hand-offs); settings: [AssistantSettingsRepository](../AssistantSettingsRepository.md) (the hand-off line and the time zone); bus; now().

## Methods

The contract's, plus:

- `requestHandOff({ taskId | itemId, contactId?, mode?, message?, checkBackAt?, returnNow? })`: starts a hand-off from the focus screen (the interrupt's, the debrief's or a board Delegate). -> `Promise<{ asked: 'person' | 'mode' | 'time' | null, card?, request?, delegation? }>`.
- `fromSentence(sentence, { taskId | itemId })`: the same from one spoken or typed sentence; adds `reading` (HandOffSentence's).
- `handleRulingAnswered({ request })`: RulingAnswered for a CheckBackTime request it asked (`requestedBy` Delegation); anything else is ignored.
- `confirmDone(delegationId)`: closes the hand-off and completes the task.
- `listWaitingOn()`: the waiting-on view's rows: every open hand-off as a plain object with `taskTitle`, `personName` and `blockedText`, overdue first, then answered, then waiting.
- `draftFor(taskId)`: what the delegate action starts from: `{ taskId, taskTitle, severity, contactId (suggested), suggestion: { minutes, at }, message (the ready hand-off line), people: [{ id, name, label }] (the marked people: the suggested one first when marked, then the task's context), others: [{ id, name, label }] (every other contact, the task's context first; labels tell namesakes apart across both lists), open (the open hand-off's row or null) }`.
- `handOffPeople()`: the marked people, `[{ id, name }]`, most recently seen first.
- `setHandOffs(contactId, on)`: marks any contact (refused for an unknown id) or clears the mark. Sends nothing. -> `{ contactId, takesHandOffs }`.
- `contactsMerged(intoId, fromId)`: the joined person is marked when either contact was; the absorbed contact's row stays, so an undone merge gets it back. -> whether the joined person is marked.
- A task made for an item (`requestHandOff({ itemId })` for an item with no task) is titled by the shared [TaskTitle](../TaskTitle.md)`.of(item)`, the same as "Make it a task".
- `handleCard` also takes `withdrawn`; it is async and answers the step it took.

## Wiring

For integration (H):

- **Construct** once, after the services it uses: `new DelegationService({ delegations: new DelegationRepository(db), tasks: assistantTaskStore, replies: replyService, decisions: new DecisionRepository(db), triage: new TriageRepository(db), items: new InboundItemRepository(db), requests: rulingRequestService, stage: stageService, contacts: hub ContactService, settings: new AssistantSettingsRepository(db), marks: new HandOffPeopleRepository(db), bus, now })`.
- **Subscribe** on the bus:
  - `ItemCorrelated` -> `noticeReply(payload)`. The payload carries `result` only; the service reads the item from `InboundItemRepository` by `result.itemId` (an `item` in the payload is used as is).
  - `CardResolved` with `card.producer === 'Delegation'` -> `handleCard(payload)`; an answer with `keptTaskId` -> `PulseService.offerNextTask({ preferTaskId })` in the same step ([AnswerFlow](../AnswerFlow.md)).
  - `RulingAnswered` with `request.requestedBy === 'Delegation'` -> `handleRulingAnswered(payload)`, the same for `keptTaskId`.
  - The Hub's `contact.changed` with reason `merged` -> `contactsMerged(contactId, fromId)` ([HubChangeFlow](../HubChangeFlow.md)).
  - `DebriefAnswered` with `answer === 'Delegate'` -> `requestHandOff({ itemId: debriefItem.itemId })`.
  - The interrupt card's Delegate first action (A's card, A's `handleCard`) -> `requestHandOff({ taskId: card.links.taskId, itemId: card.links.itemId })`.
  - The pulse (F) calls `checkOverdue(at)` on every tick with its clock; nothing else is needed at startup (a check-back missed while the app was off fires on the first tick).
  - An OverdueDelegation card delivered Now should reach registered devices like an interrupt (F's `pushInterrupt`), when integration pushes interrupts.
- **Voice**: whatever captures speech calls `DelegationService.fromSentence(text, { taskId })` with the task in front of the user.
- **UI calls** through the `assistant` door, `call('assistant', '<ServiceClassName>.<method>', [arguments])`:
  - [WaitingOnView](../../ui/widgets/WaitingOnView.md): `DelegationService.listWaitingOn`, `DelegationService.confirmDone`, `DelegationService.takeOver`. Listens for `assistant.TaskDelegated`, `assistant.DelegationAnswered`, `assistant.DelegationOverdue`, `assistant.DelegationClosed` on the Hub broadcast.
  - [TaskDelegation](../../ui/widgets/TaskDelegation.md): `DelegationService.draftFor`, `DelegationService.delegate`, `DelegationService.takeOver`, `DelegationService.setHandOffs` (someone picked from everyone else).
  - [HandOffMarkView](../../ui/pages/HandOffMarkView.md) on the People page: `DelegationService.handOffPeople`, `DelegationService.setHandOffs` (everyday tier: marking sends nothing).
- **Where the UI mounts**:
  - WaitingOnView is a Hub Dashboard widget module (`mount(root, host)`, like the other Hub widgets). Recommended: not a widget of its own on the grid but a "Waiting on" view opened from the board widget's head (the board is where delegated tasks disappear from), mounted into an overlay or a side section of the board widget with `WaitingOnView.mount(element, host)`; integration may instead register it as a widget in the manifest beside the board.
  - TaskDelegation goes in `HubTaskDetail`'s body as a section above Description: `new TaskDelegation(sectionElement, host, { onChange: () => boardWidget.refresh() }).open(task.id)`.
- **Tools or routes**: none required. An MCP tool for voice or agents could expose `fromSentence` later.
- **Settings**: `AssistantSettings.handoffLine` (the hand-off wording, `{task}` filled in) belongs in the assistant's settings section next to the disclosure line.
