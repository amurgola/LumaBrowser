# ChatTurn

`core/llm-server/chat/router/ChatTurn.js`

One chat turn, built fresh for every `chat()` call.

## Methods

- `new ChatTurn(deps)`; deps: `{ chatStore, conversation, attachments, regions, modes, reaction, contextWindow, compaction, thinking, agentDispatch, dispatcher, modelSettings, inFlight, reclaimer, getDocs, getMemory }` (`getDocs`: lazy `() => DocsKnowledgeBase | null`; `getMemory`: lazy `() => MemoryService | null`; `modelSettings`: [ModelSettings](../../service/ModelSettings.md) or null; `regions`: an [EditRegionRecorder](EditRegionRecorder.md) or null).
- Model refs: the picked ref (`args.modelRef`, or a mode's `turn.modelRef` pin), possibly a `profile::` ref, is what the conversation remembers (`open`, `rememberModel`, `pinModel`); the base ref from `modelSettings.resolve` is what the turn routes, measures and stores on its messages. A picked profile that was deleted fails the turn up front with `{ success: false, error }` before anything is persisted; a mode pin to a deleted profile is ignored and the composer's model kept. The resolved overrides' `reasoningEffort` feeds the dial as `modelEffort`; their `maxParallelToolCalls`, `agentTimeoutMinutes` (as `userTimeoutMs`) and `agentMaxIterations` (as `userMaxIterations`) reach the agent dispatch as `modelBudget` (null when none is set); and when a profile was picked its ref rides the dispatch extra (both paths) as `settingsRef`, so the dispatcher applies the profile's overrides while routing on the base.
- `async run(args)`; args: `{ conversationId, modelRef, messages, userMessage, temperature, agent, regenerateMessageId, editMessageId, attachments, disabledTools, choicesEnabled, noThink, reasoningEffort, voice, docsSource, memory, withoutMemory, mediaModels, send, evalOverrides, approvalOverride, nested, runApprovals, userNotice, background }`. `background` (`true`) marks the conversation this turn creates as one not started in the chat tab (the placement test); it does nothing for an existing conversation. `userNotice` (`{ provider, toolCalls }`) marks `userMessage` as written by the app for the model in the user's place, not typed by the user (a background task's results, from [BackgroundTaskTurn](../tasks/BackgroundTaskTurn.md)); it is handed to `addUserMessage` and kept on the row. Such a turn sets the conversation's model with `pinModel` instead of `rememberModel`, so a turn the app started never changes the default model for new chats. `runApprovals` (`{ granted, onGranted }`) is handed to [AgentTurnDispatch](AgentTurnDispatch.md) to carry a conversation's "allow for this run" grants across its runs. `docsSource` (boolean) is the "@lumabrowser-documentation" pill: when true and the index is on this build, the turn gets a [DocsSourceGrant](DocsSourceGrant.md). Returns `{ success: true, conversationId, assistantMessageId }` once dispatched, or `{ success: false, error, ...hints, conversationId?, assistantMessageId? }`. Steps: validate (`messages is required`, `modelRef is required`); abort the in-flight turn without marking the server dirty and cancel a pending reclaim; open the conversation; sync Tools and choices, remember the docs pill (`rememberDocsSource`), the memory switch (`rememberMemory`) and the chat's own image, edit and video model (`mediaModels`, `rememberMediaModels`, see [ConversationMediaModels](ConversationMediaModels.md)), add the user row (an edit's row is a variant of the original prompt), persist image artifacts, record the regions the user painted on them or on earlier images (`attachments` entries of kind `region`, and `region` on image entries), remember the model; apply the mode (force agentic, temperature when unset, model pin, then [ModeTurnMessages](ModeTurnMessages.md): the mode's own trimmed history, its post-history prompt, and on the plain path its system prompt at the head; the mode's `samplers` ride both dispatch paths as `extra.samplerOverrides`); add the placeholder (a regeneration variant under the original turn's parent, else continuing the thread); send `meta { conversationId, assistantMessageId, userMessageId, userArtifacts, userRegions }`; compact; on the plain path outside a mode, lead the thread with the base prompt ([PlainChatPrompt](PlainChatPrompt.md)`.applyTo`: role, date, how to answer, the user's custom instructions; a thread that brings its own system message keeps it); fold `WIDGETS` (plain chat, not voice) / `CHOICES` / `VOICE` into the plain path's system head (`CHOICES` never for a mode whose descriptor says `choices: false`, see `ChatModeRegistry.allowsChoices`; the conversation's own flag is still persisted as the user set it); on the plain path with a docs grant, fold the documentation passages matching the user's message in too (`prepass`; a failure leaves the messages alone); resolve the thinking dial; dispatch through `AgentTurnDispatch` (handing it `docsGrant`) or the dispatcher (trace `{ conversationId, turnId, callType: 'chat' }`); register the in-flight turn unless it already ended.
- `nested` (`{ signal? }`) runs the turn inside another turn's tool call (a [delegated sub-conversation](../delegation/SubConversationRun.md)): it skips the supersede, never touches the router's in-flight slot (begin or clear), and `signal` (an AbortSignal) aborts it like a Stop would (immediately when already aborted). The global Stop still halts it through the shared bridge.

- Stopping before dispatch: `_trackEarly()` registers an abort handle (the in-flight slot, or the `nested` signal) before the mode's `buildTurn` runs, and the mode gets that handle's signal through [ChatModeTurn](ChatModeTurn.md). When the turn was aborted by the time the placeholder is announced, `_stoppedEarly` closes the placeholder out as an aborted reply (`done { aborted: true }`, the mode's reaction told `aborted`) and nothing is dispatched; `run` returns `{ success: true, conversationId, assistantMessageId, aborted: true }`. Once the model is dispatched the stream's own handle replaces the early one.

## Why

A nested turn must not supersede: the turn it would abort is the parent waiting on it.

A mode's `buildTurn` can take a while (a roleplay turn waits, up to a minute and a half, for the previous reply's bookkeeping). Until the model was dispatched the turn had no abort handle at all: Stop did nothing, the wait ran out, and the reply then streamed into a page that believed it had been stopped.

The plain path dispatches through [EmptyReplyRetry](EmptyReplyRetry.md): a reply that comes back with no visible text (a model that answered inside its reasoning and stopped) is asked for again, up to twice, as the agentic path already does. The agentic dispatch also gets `userText`, the user's own words, so the bridge's tool-group heuristics do not read what a mode wrote around them.

The supersede keeps the warm server and its KV cache: a healthy llama-server frees its slot on disconnect, and a wedged slot is the explicit Stop's job. Per-turn state lives on a per-turn object, since a second turn can start while the first awaits compaction.

## Memory

Once the mode has resolved, the turn asks for a
[MemoryGrant](../../../memory/MemoryGrant.md). `_memoryOn` decides, in this order:

1. an eval run, or `withoutMemory: true` (a turn started from one run for
   someone else): off, whatever else says;
2. the mode's turn says `memory: true` (an agent the user opted in): on;
3. `memory` as a boolean (the gear panel's "Use memory in this chat"): as it says;
4. no `memory` given (a turn the app started in the conversation): the
   conversation's stored switch ([TurnConversation](TurnConversation.md)`.memoryOf`).

On the Tools path the grant is handed to
[AgentTurnDispatch](AgentTurnDispatch.md) as `memoryGrant`. On the plain path its
`plainDoc` is appended to the system head after the documentation passages, so the
model can read the entries but not save any. Without a grant the turn neither
reads nor writes memory.

## Title after the first exchange

Deps also take `titles` ([ConversationAutoTitle](ConversationAutoTitle.md) or
null). The turn reads the conversation's title right after opening it
(`titleAtStart`) and hands `{ conversationId, titleAtStart }` to
`titles.afterTurn` from its [TurnStream](TurnStream.md)'s `onCompleted`, so the
AI title is decided in the main process for every turn that completes,
whoever sent it. `args.autoTitle === false` skips it (the placement test,
whose turns are timed).
