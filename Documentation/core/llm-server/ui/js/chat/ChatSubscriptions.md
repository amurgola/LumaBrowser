# ChatSubscriptions

`core/llm-server/ui/js/chat/ChatSubscriptions.js`

Subscribes the chat to the host's pushes. Every push is optional on the API.

## Methods

- `install()` (async):
  - `onChatEvent` to [ChatEventRouter](stream/ChatEventRouter.md);
  - `tabPreview.onFrame` to [TabPreviewCard](turns/TabPreviewCard.md), and
    `tabPreview.getEnabled()` into `state.tabPreviewEnabled`;
  - `onOpenConversation(id)` opens it (the Dashboard's deep link);
  - `onPalette` through [PaletteDeepLinks](PaletteDeepLinks.md) (the search
    palette's setting reveals and artifact links);
  - window `luma-open-conversation` `{ conversationId }` opens it (a
    delegation card's "Open conversation");
  - `onSchedTasksEvent` / `onTriggersEvent`: refresh the sidebar, re-open the
    runs view showing that task or trigger, mirror a renamed setup chat in the
    top bar; a trigger `'open'` event deep-links to its runs view;
  - `onServerEvent`: `'providers-changed'` re-lists models; `'modes-changed'`
    reloads the chat modes (`chatExt().reload(api)`) and redraws the sidebar
    launcher and the conversation pills, so a mode registered after the page
    loaded (the first custom agent's "Chat with agent", an add-on just
    installed) shows without a reload; `'state-change'`
    re-probes the thinking dial (forced only on `'ready'`), applies the server
    state to [Availability](composer/Availability.md) and re-lists models;
  - `onServerState` to Availability.

## Conversation changes

`api.conv.onChanged` (optional; the web client has none) goes to
[ConversationList](sidebar/ConversationList.md)`.applyRemoteChange`: conversations
written anywhere (a terminal session, an agent run, a title the host gave, another
window) reach the sidebar and its background count without a reload.

## Background-job events

`api.onConvJobsEvent` goes to [ConversationJobsStrip](jobs/ConversationJobsStrip.md)
`onEvent`; a `posted` event also refreshes the conversation list, which lifts the
conversation that received the outcome message. A `turn` event (the host about to answer
a background task's results by itself) goes to [HostTurns](stream/HostTurns.md)`.follow`
instead, and not to the strip. A `shown` event (a background task's pictures stored on the
reply that asked for them) goes to [BackgroundTaskArtifacts](jobs/BackgroundTaskArtifacts.md)`.show`
and then to the strip, which counts it as ready.
