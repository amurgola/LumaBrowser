# LitePanel

`extensions/ai-chat/ui/lite-panel/LitePanel.js`

The AI Chat side panel controller over the modern chat machinery: real
ChatStore conversations through `chat2`/`chatEvent`. The router owns the
turn (tool parsing, prompting, persistence); this class owns the panel's
ResonantView, its history list, the run zoom and the per-chat tool checklist. Turn contention is
supersede-by-design: a turn here aborts an in-flight LLM-tab turn and vice
versa.

## Methods

- `new LitePanel({ api?, tabAPI?, getActiveTabId? })`: `api` defaults to
  [ChatPanelApi](../ChatPanelApi.md)`.build(window.ipcBridge)` and throws
  "LitePanel: a chat api (window.ipcBridge) is required" without one. Installs
  [LitePanelStyles](LitePanelStyles.md), mounts the panel view on `#aiChatPanel` (the
  markup is already in the page, see below; without it the view has its markup off the
  page), subscribes to
  `onChatEvent`, `onState`, `onConvJobsEvent` and `conv.onChanged`, and lists
  conversations (`conv.list({ limit: 50 })`). `conv.onChanged` (conversations
  written anywhere: a new one, a rename, a title the host gave, a delete)
  reloads the history; a push with `listChanged: false` (only message bodies
  rewritten) is ignored.
- `checkLlmAvailability()`: `listModels`, keeps a still-listed model ref,
  else the last used (`getLastModelRef`, string or `{ ref | modelRef }`), the
  `defaultRef` or the first (`_pickModelRef`). A ref left on a local model that is not
  the configured one (`current: false`, not a profile) gives way to the default, as in
  `ChatModelList.canStand`, except a model just picked here (`_pickedRef`), kept until
  its first message has made it the configured one. Fills the picker; paints `getState()` (or a
  state derived from the list when it fails). Resolves whether any model is
  listed; a throw paints an error state and resolves false.
- `showConversation(conversationId, { placeholder }?)`: opens the panel on one stored conversation, for an
  add-on that started a chat of its own (Site Extensions' builder, from a page or a tab). It reloads the history,
  opens the conversation, shows `placeholder` in the empty input (reset when another conversation or a new one
  opens) and opens the panel or focuses its input. With no model set up it opens Setup instead, as the toolbar
  button does, and resolves true. Resolves false when neither happened: no id, a turn is running here, or the
  conversation could not be read. The conversation's mode comes from its stored meta, so the turn it runs is the
  add-on's.
- `destroy()`: unsubscribes.
- Public fields read elsewhere: `api` (Export All), `state`, `thread`,
  `modelRef`, `disabledTools`, `serverState`, `reqId`.

## The view

The panel's markup ([AiChatMarkup](../AiChatMarkup.md) `CHAT_PANEL_HTML`) carries the
bindings; its templates are [LitePanelTemplates](LitePanelTemplates.md). Variables:
`open` (the panel's `active`), `configured` (false: the no-model notice at the top of
the thread, a disabled input whose placeholder says "Set up a model in the LLM tab to
start chatting", Send disabled), `running` (Send hidden, Stop `.active`, input
disabled), `draft` (the input), `statusText`, `jobsText`, `modelOptions` /
`pickedModel` / `modelsListed` ([LiteModelPicker](LiteModelPicker.md)), `toolsOpen` /
`toolEntries` ([LiteToolsPopover](LiteToolsPopover.md)), `conversations`
([LiteHistoryList](LiteHistoryList.md)) and `rows` (the thread,
[LiteThreadView](LiteThreadView.md)). Handlers: `send`, `stop`, `close`,
`newConversation`, `deleteConversation`, `openSetup`, `pickModel`, `inputKey`,
`toggleTools`, `toggleTool`, `openConversation`, `openArtifact`, `answerCard`. The
toolbar button and its dot are the shell's (`#aiChatToggle`): the panel listens for
its click, toggles its `is-open` class and [LiteServerBadge](LiteServerBadge.md) paints
it. A click outside `.ai-chat-tools-wrap` closes the tools popover.

## The turn

Send (button or Enter without Shift) needs a model (one availability check
otherwise; then "No model configured. Open the LLM tab to set one up."). It
pushes the user message onto the thread and sends `chat2({ requestId:
'lite-...', conversationId?, modelRef, messages: <full thread incl. the new
message>, userMessage, agent: true, tools: true, disabledTools })`. Events for
this request run through [LiteChatReducer](LiteChatReducer.md) and are painted
on the next animation frame by [LiteThreadView](LiteThreadView.md); `done` or
`error` ends the turn (restores the composer and zoom, appends the assistant
text, autotitles a new conversation, refreshes the history). A refused or
thrown `chat2` becomes an error event. Stop calls `chatAbort()`. While a turn runs Send is hidden and Stop gets
`.active` (`.ai-chat-stop` is `display: none` until then).

## Other behaviour

- Toggle button: with `configured === false` it calls
  `openSetup({ expand: 'models' })` instead of opening; Escape closes the tools
  popover, else the confirm modal, else the panel.
- Picking a model stores it with `setLastModelRef`.
- Opening a conversation (not while running) shows its user and assistant
  messages (a reply with its artifacts as cards), the app's background-task results
  messages as slim lines (not as "You:" messages; their text still goes to the model as
  history) and its `disabledTools`, and reads its running jobs; New resets; Delete confirms through
  [LiteConfirm](LiteConfirm.md), then `conv.delete`.
- Tool checklist toggles persist with `conv.setDisabledTools` once a
  conversation exists ([LiteToolsPopover](LiteToolsPopover.md)).

## Background tasks

What the chat model starts with `run_in_background` in a panel conversation shows in
the panel, from the same host events the LLM tab uses (no second delivery path):

- `changed` and `finished` job events move [LiteTaskLine](LiteTaskLine.md), one line
  above the input ("2 tasks running · Fox · queued"), read with `convJobs.list` when a
  conversation opens.
- `shown` ([BackgroundTaskDisplay](../../../../core/llm-server/chat/tasks/BackgroundTaskDisplay.md)):
  the task's artifacts join the reply on screen as cards
  ([LiteArtifactCards](LiteArtifactCards.md)), found by the reply's stored id, and its
  thread entry. Another conversation's are left to its stored row, which shows them when
  it opens.
- `turn`: the host is about to answer the finished tasks.
  [HostTurns](../../../../core/llm-server/ui/js/chat/stream/HostTurns.md) follows it
  over `convJobs.followTurn`, with the panel's own surface: its `streaming` is the
  panel's `state.running`, the turn's conversation is on screen when it is the panel's,
  and `showHostTurn` pushes the opening message as a notice entry, draws its line and
  makes the host's request id the panel's turn in flight. Later events of that turn then
  run through the reducer like the panel's own; one for a conversation not on screen,
  or arriving while the panel's own reply streams, is let go.

The LLM tab and the panel are separate pages with one broadcast each, so a conversation
open in both shows each picture once in each; within the panel a card joins a message
once by artifact id, and the results message carries only what was not shown earlier.

## Globals

Reads `window.ipcBridge`, `window.tabAPI`, and the shell's active tab id
(`activeTabId` resolved through the global lexical scope, else
`window.activeTabId`); listens on `document` for click and keydown.
