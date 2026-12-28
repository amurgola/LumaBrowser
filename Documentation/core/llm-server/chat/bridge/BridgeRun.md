# BridgeRun

`core/llm-server/chat/bridge/BridgeRun.js`

One Tools-on chat turn: wires the run's tool set, parser, dispatch pipeline and
streaming into an AgentRunner driven by the user's model, runs it, and
normalises its output onto the chat router's hooks.

## Methods

- `new BridgeRun(host, options)`: `host` is `{ router, db, isBridgeAborted(),
  approvalWait, takeoverWait }` (from the facade); `options` are
  [AgentChatBridge](../AgentChatBridge.md)`.run`'s, undefined values falling
  back to `BridgeRun.DEFAULTS`. Creates `control` ([RunControl](turn/RunControl.md)).
- `start()` returns `{ abort, done }`. Setup is synchronous (and throws for a
  missing `deps`); `done` runs the turn and resolves after the terminal hook.
- `BridgeRun.DEFAULTS` (now also `userMessageId`, the stored user row this
  turn's task came from, and `userText`, what the user typed without what a
  mode wrote around it), `IMAGES_GROUP`.

## Flow

1. Tools: [RunToolSet](tools/RunToolSet.md), [NativeToolPlan](tools/NativeToolPlan.md)
   (its `enabled` is copied onto the tool set's `groups.nativeTools`, so activation results are
   worded for the route, and passed to the agent run, which renders the base prompt for it),
   [AgentBudget](AgentBudget.md), [RunHealth](turn/RunHealth.md),
   [RunToolCallParser](parsing/RunToolCallParser.md), and the executor chain
   [TruncationGuard](tools/TruncationGuard.md) -> [ToolCallPipeline](tools/ToolCallPipeline.md)
   ([ToolLoopMonitor](../ToolLoopMonitor.md), given the mode's injected tool names as
   `modeTools` so the Site API builder's runs get its uncompiled-reads check; watched by RunHealth for the done payload;
   [ApprovalCheck](tools/ApprovalCheck.md))
   -> [ToolDispatch](tools/ToolDispatch.md), in a [BridgeToolbox](tools/BridgeToolbox.md).
   The approval policy is `ApprovalPolicy.resolveRun` over the
   `core.llmServer.chat.approvalPolicy` setting, interactive when
   `allowTakeover`; `approvedTools`, `onRunApproval` and `onRunApprovalUsed`
   become its `granted`, `onGranted` and `onUsed`.
2. Streaming: [StreamMirror](turn/StreamMirror.md), [RunImages](turn/RunImages.md),
   [CompletionDriver](turn/CompletionDriver.md), [AgentEventRelay](turn/AgentEventRelay.md).
3. Agent: `new AgentRunner({ browserTools, sendCompletion }, { browserService },
   deps.db)`.
4. Turn: [TurnPrompt](prompt/TurnPrompt.md) (with `priorMessages` as the sent
   forms, so a prior user turn keeps the manuals it delivered), groups
   pre-activated by [GroupIntent](groups/GroupIntent.md) from `userText`
   when the caller passed it, else from the task (the router's group routing
   reads the same text: a roleplay's story state and scene notes ride in the
   task, and a phrase such as "recent events" there loaded the web group and
   its manual for nothing), the
   [ArtifactCatalog](prompt/ArtifactCatalog.md), the [VisionHint](prompt/VisionHint.md).
5. `done`: [GroupRouting](groups/GroupRouting.md), then the group state's
   `freezePromptKeys` (the conversation's first turn fixes the groups the
   system prompt carries) and `pendingManualKeys` (minus the manuals the
   prior turns already carry, `ManualDelivery.carriedKeys`), the
   [ImagePromptHint](prompt/ImagePromptHint.md) when the images group is
   active (for the conversation's own image and edit model when it picked
   them), [SystemPromptAppend](prompt/SystemPromptAppend.md) (with the frozen
   `promptKeys` as its active groups), `RunToolSet#runToolList`, then `agent.run` with the
   catalog, the pending manuals ([ManualDelivery](prompt/ManualDelivery.md)),
   the task and, when the caller gave one, its `requestReminder` after a
   blank line (see "Request reminder" below), `priorTurns`, the [RunResultSpill](RunResultSpill.md)
   writer, `tabId`/`lazyTab` (a pinned tab is used as is), `autoCloseTab:
   false`, the budget, `tools`, `systemPromptAppend`, `systemPromptOverride`, `systemRole`,
   `promptExperiments`, `nativeTools`, `nativeToolsTokens`,
   `onToolResultEvicted` (mode tools' eviction hooks), `compactionCarry`
   (`ManualDelivery.carryOver` for the active groups the system prompt does
   not carry), `compactionCheckpoint`
   ([ConversationCheckpoint](ConversationCheckpoint.md), native history
   only), `noBrowser`,
   `ctxPerSlot`, `carryReasoning` (the router's `modelCarriesReasoning(modelRef)`; true when the router has
   no such method), `screenshotVision`, `onEvent`, `onWorkTab` (the
   [TabPreviewSession](TabPreviewSession.md)`.start`, none for a pinned tab) and
   `shouldAbort`. The session is created in `start()`, before the tools, because
   the tool context's `webTabRender` ([SilentTab](../web-tools/SilentTab.md)) is
   given a watcher that shows each lookup tab in the card while it is open
   (`show` when it opens, `release` before it closes). Only a turn a person is
   watching in the chat gets that watcher (`allowTakeover`, and no pinned tab):
   a scheduled task's or a guest's turn has no card to show a lookup in.
6. The preview ends BEFORE any terminal hook, then [TurnFinisher](turn/TurnFinisher.md);
   a lazily created work tab is closed after, off the critical path. When nobody
   can take over (`allowTakeover` false: a scheduled task, a trigger, an eval or a
   proxied turn) the tabs the model opened itself with `create_tab` (the run
   result's `openedTabIds`) are closed too; each scheduled task run used to leave
   one in the strip (ISSUES.md 23). An interactive chat turn keeps them: the user
   asked for them. `keepTabs` (default false) closes nothing: a headless caller
   asked to leave its work on screen (AI Chat's `autoCloseTab: false`).
7. On the run's first request (the driver's `onFirstSend`): the task text as
   sent is written to the user row
   (`chatStore.updateMessage(userMessageId, { sentContent })`), so later turns
   replay the manuals it delivered with that turn ([SentForm](prompt/SentForm.md)).
   A turn without `userMessageId` (a regeneration, the sharing proxy) records
   nothing; the next turn finds the manual missing and delivers it again.

## Tool context

Every built-in handler's `ctx` carries `conversationId`, `assistantMessageId`,
`deps`, `hooks`, `artifacts`, `trace`, `isAborted`, `ctxPerSlot`,
`editRegions` (an [EditRegionIndex](prompt/EditRegionIndex.md) of the regions
the user painted in earlier turns, for `edit_image`), `mediaModels()` (resolves
the conversation's own image, edit and video model, read from its meta on
every call and narrowed to what is still installed,
[ConversationMediaModels](../router/ConversationMediaModels.md)`.usable`),
`kbScope`, `webSession`,
`webTabRender`, `allowTakeover`, `takeoverWait` and `takeoverAttention`.

## Outside the chat

- Headless callers ([AiChatBridgeRunner](../../../../extensions/ai-chat/AiChatBridgeRunner.md)) get
  three options the chat never sets: `includeScreenshot` (default false, passed to the agent run, which
  attaches a screenshot of the work tab before it is closed), `keepTabs` (above), and the `onRunResult(result)`
  hook, called with the AgentRunner result (work tab, steps, tool calls, summary, screenshot) after the run and
  before the preview ends and any terminal hook. A throwing `onRunResult` is ignored.

- The approval check gets a [DesktopCallRisk](../approval/DesktopCallRisk.md)
  assessor over [BridgeGlobals](BridgeGlobals.md)`.desktopService()`, so a
  password field or a payment window asks every time.
- The tool context carries `takeoverAttention` (the host's, see
  [AgentChatBridge](../AgentChatBridge.md)) for `ask_user_takeover`.
- The event relay gets the host's [RunProgress](turn/RunProgress.md); the run
  reports its end to it before any terminal hook (`_endProgress`).

## Tool context

The tool context also carries `approvalOverride` (set for terminal sessions and triggers), which VaultToolsHandler uses
to treat those runs as outside callers.

The ToolCallPipeline also gets `vaultCaller` (`VaultToolsHandler.callerOf` of the run) for key placeholders.

Option `withholdTools` is passed to `RunToolSet`. Option `forGuest` (a turn run
for a paired Network Sharing client) reaches the tool context, where
[ToolDispatch](tools/ToolDispatch.md) keeps the run's calls off this computer's
own addresses, files and internal pages.

## Request reminder

Option `requestReminder` (a string, null by default) is the caller's reminder
for this one request. `_requestClose` writes it once, after the user's own
text at the end of the task, so it is the last thing of the request the model
reads before the per-step tail ([TurnReminder](turn/TurnReminder.md): the
clock, `turnReminder`, the format block). It stays in that message for the
whole run and is not written again on the steps after it. A later turn replays
the message without it, as it does the clock and the format block
([SentForm](prompt/SentForm.md) keeps the user's text and delivered manuals
only), so it never accumulates in the history. The chat assistant uses it for
its line on unfamiliar names
([ChatAssistantText](../ChatAssistantText.md)`.requestReminder()`).

## Per-step reminder and final check

Two options exist for the conversation's plan ([PlanTool](../plan/PlanTool.md)), both
null by default: `stepReminder` (a function) goes to
[CompletionDriver](turn/CompletionDriver.md), which asks it on every request for text
to put at the prompt's tail beside `turnReminder`; `finalCheck` (a function) goes to the
agent run ([RunOptions](../../agent/RunOptions.md)) and is asked once when the model
gives its final answer. A third, `awaitsLaterResult` (a function, null by default), goes
to the agent run beside `finalCheck`: true once the turn started a background task
([BackgroundTaskTools](../tasks/BackgroundTaskTools.md)), so a short answer that says
the result comes later is not nudged.

## Background tasks

Two more options, null by default, come from the turn's
[BackgroundTaskTools](../tasks/BackgroundTaskTools.md): `slowCalls` (a
[SlowCallBudget](../tasks/SlowCallBudget.md)) and `stepNotices` (a function). `_buildGuard`
wraps the reply's dispatch in a [YieldingDispatch](tools/YieldingDispatch.md) with
`slowCalls`, so a direct call that is still going after the budget goes on as a
background task; `stepNotices` goes to the agent run
([RunOptions](../../agent/RunOptions.md)), which asks it before every request for the
results of tasks that have ended since.

`_buildGuard` builds one [ChatToolTable](tools/ChatToolTable.md) and one tool context
and shares them between the reply's [ToolDispatch](tools/ToolDispatch.md) and a
[DetachedToolCalls](tools/DetachedToolCalls.md) over the same pipeline and tool set,
set on the context as `ctx.detached`. A session tool (`run_in_background`) uses it to
admit and run another of the run's tools apart from the reply.

## Changes (2026-11-25, guest conversations)

Option `conversationMeta` (a getMeta / setMeta store, [GuestConversationMeta](../router/GuestConversationMeta.md))
replaces the router's chat store for `mediaModels()` on a guest turn, whose conversation is not on this computer.
A `forGuest` run never gets a `compactionCheckpoint`: it would write meta for a conversation the host does not keep.
