# DigestView

`extensions/personal-hub/ui/widgets/DigestView.js`

The digest area: the latest delivered digest, one plain line per entry in the order the assistant ranked them, with Earlier and Later to read past ones and the slot as "Today, 12:00". Something to read, never a prompt: no actions that want an answer, no counts, nothing marked unread. With no digest yet it shows one quiet sentence. A refusal shows inline.

Each line carries its context as the Work log's chip ([HubWidgetTemplates](HubWidgetTemplates.md)`.CONTEXT_TAG`, registered as `contextTag` and filled by its `contextTagFields`, as in [WorkLogEntryRow](../worklog/WorkLogEntryRow.md), styled by [WorkLogStyles](../worklog/WorkLogStyles.md)), from the `contextName` and `contextColor` the entry was written with. With the optional `open(entry)` callback, a line about a task (`entry.taskId`) or about an item whose conversation can be opened (`entry.threadId`) is a button (keyboard reachable, focus ring, quiet hover) that opens it; without it, or for an entry with neither, the line is plain text (an `itemId` alone has nowhere to go). [HubDigestWidget](HubDigestWidget.md) and [HubFocusPage](../pages/HubFocusPage.md) wire `open` to the task detail and to `openThread`. The digest entries carry no `threadId` yet; until the main process adds it, only task lines open.

It assumes no widget: it needs `call(method, args)` (the assistant's door) and a container, so it can sit in [HubDigestWidget](HubDigestWidget.md) or on the focus screen's idle state. Styles are injected once (`hub-digest-styles`, classes `hub-dg-*`) on the design tokens; the rule between entries is `.hub-dg-entry + .hub-dg-entry` because a list's rows follow its hidden template element.

It is a ResonantView inside the `.hub-dg` element it appends to the container (`MARKUP`): the error line (`digestError`), the empty sentence, the bar (`when`, Earlier and Later), and the list of `entries`, one row per entry drawn as `digestEntry` (plain line) or `digestEntry:open` (a button) by `res-use-by="lineKind"`.

## Methods

- `constructor({ call, now, open })`: open(entry) is optional.
- `mount(container)`: draws and loads. `attach(container)`: draws only.
- `settled()`: a promise for the moment the page shows the last paint.
- `refresh()`, `load()` (`DigestService.list({ limit: 20 })`), `paint(digests)`: a new newest digest moves the view to it.
