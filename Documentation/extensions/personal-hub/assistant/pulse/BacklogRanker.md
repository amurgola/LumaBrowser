# BacklogRanker

`extensions/personal-hub/assistant/pulse/BacklogRanker.js`

The standing ranked backlog (workstream F): every open task on the unified board (tasks that were there before the assistant started count as much as new ones), ranked by context order, due date, who is waiting on it and whether they are a priority contact, links to open incidents, how long it has sat, and how much time the calendar leaves before the next commitment. Parked and delegated tasks are not in it.

Filled in by workstream F. See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; F fills in this class):
  rank({ at? }) -> Promise<BacklogEntry[]>: rank 0 first, each with a one-line reason. AssistantModel with the
    RankBacklog judgement may reorder and word the reasons; the rules rank alone without a model.
  suggestNext({ excludeTaskIds?, at? }) -> Promise<BacklogEntry | null>: the top entry not excluded.
Never: changes a task, or returns a parked or waiting task.
```

## Construction

`constructor({ tasks, incidents, delegations, contacts, contexts, calendar, model, judgement, items = null, settings = null, now = () => new Date() })`: tasks: AssistantTaskStore; incidents: IncidentRepository; delegations: DelegationRepository; contacts: ContactPriorityService; contexts: ContextService (list, in the user's order); calendar: CalendarService (listEvents); model: AssistantModel; judgement: the RankBacklog Judgement ([RankBacklogJudgement](../judgement/RankBacklogJudgement.md) when not given); now().

Added by F (optional): items: InboundItemRepository (who is waiting: the senders of a task's linked items); settings: AssistantSettingsRepository (the user's time zone for due days).

## Methods

- `rank(options)`
- `suggestNext(options)`

## How it ranks

For each open task (state Open; parked and waiting tasks are never in it) it gathers facts: context rank, due date in days in the user's zone, the people waiting (senders of linked items, and whether each is a priority contact), an answered or overdue hand-off, an open incident tied to it, its age, a size stated in its title (for example "3h" or "20 min"), and the minutes free before the next calendar commitment in the next 24 hours. [BacklogScore](BacklogScore.md) turns them into a score and a one-line reason. A task known to be longer than the free time sinks below everything that fits. All reads are guarded: a broken calendar or contact lookup leaves that fact out.

The model (RankBacklog) is asked only when the facts changed since the last answer, so an idle pulse does not call it every minute. Its order is merged with the rules' order (ids it left out follow in the rules' order) and its reasons replace the rules' where given.
