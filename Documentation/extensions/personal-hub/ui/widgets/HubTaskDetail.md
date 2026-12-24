# HubTaskDetail

`extensions/personal-hub/ui/widgets/HubTaskDetail.js`

The board widget's task detail: an overlay inside the widget with the task's
tracker status, where it lives, its people, dates and tags, the description,
its message thread (remote comments, local messages with unsynced ones marked,
and session notes, labelled as such)
and a composer that sends a message to the task. Right after the task's facts
come the focus assistant's parts for it: the signals behind its problem
([TaskSignals](TaskSignals.md)) and the hand-off
([TaskDelegation](TaskDelegation.md)). The task can be hidden from
the board from here.

## Methods

- `new HubTaskDetail(root, host, { onChange, onHide? })`: `onHide(taskId,
  hidden)` hides or shows the task; without it there is no Hide button.
- `open(taskId)`: appends the `.hub-detail` overlay to the widget root,
  mounts one ResonantView on it (`MARKUP`, rows `META_ROW` with parts by
  kind, `MESSAGE`), shows `Loading`, calls `getTask(taskId)` ->
  `{ task, messages, source }` and fills the head, the body and the composer.
  After a send or an unhide it loads the task again into the same view, so
  the assistant's parts and the draft area are not drawn again.
- `close()`, `isOpen()`.

## Layout

- Head: a source eyebrow (the source label, else `Local task`), the title,
  `Open in ClickUp` (`Open` for other kinds) when the task has a url,
  `Hide` / `Unhide` through `onHide` (hiding closes the detail, unhiding
  reopens it) and a close icon.
- Meta: a label/value list leaving out empty fields: Status (the
  [TaskChrome](TaskChrome.md) `STATUS_PILL`, a `Moving to "<status>" (not synced
  yet)` note, a `Hidden` badge), Sync (the task's last push error in
  `.hub-sync-error`, only while `syncError` is set), List (`Source / Space / List`), Assignees
  (initials plus name, read through `TaskChrome.names` so `{ id, name }`
  objects no longer render as `[object Object]`), Due, Priority, Tags.
- The assistant's parts, right after the meta list: a `.hub-detail-signals`
  slot (`res-scope`, so the inner view owns it) for
  [TaskSignals](TaskSignals.md) (it hides itself for a task with no
  problem) and a `section.hub-detail-handoff` (shown while the assistant is
  on) holding a `.hub-detail-delegation` slot for
  [TaskDelegation](TaskDelegation.md) (`onChange` is the detail's own, so
  the board reloads after a hand-off). They are drawn once
  [AssistantTier](../AssistantTier.md)`.isOn(host)` answers true. While it
  answers false one
  [AssistantOffNote](AssistantOffNote.md) row (`TEMPLATE`) shows there instead (`OFF_TEXT`: `The
  assistant is off. Handing a task off, and the signals behind a problem,
  show here once it is on.`, with `Assistant settings` opening the
  Dashboard settings panel on its Assistant pane); with no assistant to ask
  (null) neither shows. The answer is ignored when another task was opened
  meanwhile.
- Description and Messages (`Messages (N)`, or `No messages yet.`) sections.

Messages: `.hub-msg` (`is-local` for messages and notes written here, with
`data-direction` set to the message's direction); a local message that is not
`synced` shows `Sending` or `Not sent: <syncError>`. A session note (direction
`note`, from [BoardService.addNote](../../board/BoardService.md)) shows the
words `Session note` where a message shows its author, then its time and its
text, and nothing about sending: it stays in the Hub. Send (or
Ctrl/Cmd+Enter) calls `addTaskMessage(taskId, body, {})`, reopens the detail
and calls `onChange`; a failure shows the error line above the composer
(one line, replaced by the next error, cleared by a good send).

## Host calls

`getTask`, `addTaskMessage`, and for the assistant's parts `assistant`
(`AssistantSettingsRepository.load`, `TaskSignalsService.forTask`,
`Correlator.split`, `Correlator.merge`, `DelegationService.*`).

The same detail opens from the digest widget ([HubDigestWidget](HubDigestWidget.md)) and the focus page's digest ([HubFocusPage](../pages/HubFocusPage.md)) for a line about a task.

## Writing help (2026-12-23)

The message box is marked `data-writing-help="Task message"` (with a `data-writing-prompt`), so on the Dashboard it gets the app's text editor when focused. No import: the page's WritingHelp finds the attribute. Ctrl+Enter still sends.
