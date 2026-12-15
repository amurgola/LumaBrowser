# RemoteDashboardPolicy

`core/network-sharing/host/dashboard/RemoteDashboardPolicy.js`

The explicit allow list for the Dashboard when a sharing client drives it. Anything not named is refused.

## Channels (`CHANNELS`)

| Channel | Remote | Why |
|---|---|---|
| `core.dashboard.widgets.listLive`, `core.dashboard.layout.get` | run | reads |
| `core.dashboard.layout.set` | keep | answered with the host's layout, nothing saved: a phone's one-column grid must not overwrite the desktop layout |
| `core.dashboard.widgets.setHidden` | refuse | arranging the Dashboard is done on the host |
| `core.llmServer.artifact.get`, `core.llmServer.artifactData.all` | run | a live module's code and saved state |
| `core.llmServer.artifactData.mutate` | run | live module state; paired clients already write it through `/sharing/artifact-data` |
| `core.llmServer.liveApi.fetch` | run, headless only | `LiveApi.fetchPageHeadless`: the guarded headless fetch, never the silent browser tab (see below); capped at two at a time |
| `core.llmServer.liveApi.openTab` | redirect | the URL opens on the phone, never as a tab on the host |
| `core.dashboard.ext.call`, `core.llmServer.liveApi.extCall` | per method | see below |
| `core.dashboard.tasks.list`, `.runs`, `.runTranscript` | run | scheduled update panel reads (a transcript is only the run's own conversation) |
| `core.dashboard.tasks.setEnabled`, `.delete`, `.runNow` | run | acting on updates the host's owner wrote |
| `core.dashboard.tasks.create`, `.update` | refuse | a task's prompt would run beyond the user's chat tools (see below) |
| `core.dashboard.openChat` | refuse | opens the LLM tab on the host |

## Extension methods (`EXTENSION_METHODS`)

Only `personal-hub` is listed. Run: its data and actions (`listThreads`, `getThread`, `setThreadState`,
`setThreadsState`, `threadToTask`, `linkThreadToTask`, `listEvents`, `listCalendarSources`, `listContexts`,
`listSummaries`, `summarizeNow`, `getFocus`, `setFocusTask`, `snapshotThread`, `listContacts`, `settingsInvoke`,
the board methods, `syncNow`, `syncStatus`, `listConnections`, and the People page's reads and edits:
`peopleIndex`, `personDetail`, `contextDetail`, `contactTimeline`, affiliations, relations, identities, merges and
profiles, `learnContact`, and `assistant`, the focus assistant's everyday tier: reads, answering its cards, focus
sessions, corrections and hand-offs, where a hand-off may message the person only within the reply policy the owner
set on the host). `settingsInvoke` is limited by the Hub itself to its
panel channels (contexts, people, summaries); account setup stays in the host's settings tab. Redirect:
`openUrl` (its URL opens on the phone). Refuse: `openThread` and `showConnectionTab` (they show a tab on the host,
`HOST_ONLY`) and `assistantSetup` (the assistant's setup tier: reply policies, the replies switch, reporter tokens,
checks that make the host fetch, profile import, source tags, devices; reason `SETUP_ON_HOST`). A method in
`refuseReasons` is refused with its own reason, the rest of the refuse list with `HOST_ONLY`.
A method the Hub adds later is refused until it is classified here (a test fails meanwhile).

## Why the page fetch is headless only

`LiveApi.fetchPage` falls back to a [SilentTab](../../../llm-server/chat/web-tools/SilentTab.md) in the
`persist:websearch` partition. That is not the owner's default session or the Hub's persisted per-tab partitions,
but it is this computer's browser: SafeFetch re-checks every redirect hop against its public-address rule, while
the tab follows redirects and runs the page's own scripts, which can reach addresses on the host's network. So a
remote call never gets the tab.

## Why scheduled update prompts are written on the host

A run of a Dashboard task executes its prompt as the host's own agent with
`ArtifactTaskScheduler.SCHEDULED_RUN_TOOLS` (web search, the artifact data tools and browser control on this
computer: navigate, create_tab, click_element, type_text and the rest), whatever the author's sharing permissions.
A sharing user's web chat turn is held to their tool list (UserOverrides tools, else the master
[WebToolAllowList](../WebToolAllowList.md)), without host-only tools, and with GuestTargetGuard keeping the agent
off this computer's own addresses (`forGuest`, GuestTurnDispatch). A prompt written from a phone would run with more
than its author may do in chat, so create and update are refused; list, runs, transcripts, run now, enable,
disable and delete act only on prompts the owner wrote.

## Methods

- `decide(channel, args)`: `{ action: 'run' | 'keep' | 'redirect' | 'refuse', reason?, url? }`.
- `httpUrl(raw)`: the URL when it is absolute http(s), else null. Only such links are handed to a client.
