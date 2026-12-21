# DeviceMemoryRelief

`core/llm-server/chat/router/DeviceMemoryRelief.js`

Makes room for a chat request the local engine refused for lack of device
memory: the idle image slots on the chat model's cards are stopped and the
cards' memory is waited for, so the request can be sent once more. The slots
reload at their next render.

## Methods

- `new DeviceMemoryRelief({ imageServerService, vramCoordinator, waiter })`.
  `imageServerService` is a getter for the
  [ImageServerService](../../../image-server/ImageServerService.md) (or null);
  `vramCoordinator` defaults to `VramCoordinator.shared`, `waiter` to a
  [VramReleaseWaiter](../../../shared/runtime/placement/VramReleaseWaiter.md).
- `async relieve(error, hooks, log)`: true when image slots were stopped, so
  the request is worth sending again. False for any other error, when no idle
  image slot holds the chat model's cards, without an image service, or when
  anything throws. Never rejects. Steps: read each chat card's free memory,
  `stopIdleSlotsOnCards(chat cards)`, log the roles stopped, send the
  `reclaiming-vram` status, wait up to `RELEASE_WAIT_MS` per card.
- `DeviceMemoryRelief.isOutOfMemory(error)`: the message reads as `oom` to
  [FailureInterpreter](../../server/FailureInterpreter.md).
- `RELEASE_WAIT_MS` 4000. The waiter looks for a 4 GB rise, which a slot that
  held little never shows, so the wait is short instead of the 12 s a hotswap
  eviction allows.

The chat model's cards are its ledger claim's (`claims.llm.devices`). With no
claim the list is empty, which the image service reads as "any card", and no
card is waited for.

## Why

2026-12-16, the Family Archive's photo cleanup: the chat model (Basalt
Qwen3.8-27B) and the edit model shared the only card. Basalt allocates its
image encoder per request, and with the edit model loaded 9 of 41 runs ended
`HTTP 400 Bad Request - the image could not be read: qwen35: no device memory
for the image encoder (1646 MiB)`. Nothing unloaded the image model, which
stays for its 15 idle minutes. [LocalServerPrep](LocalServerPrep.md) already
stops the image servers and retries once when the chat model fails to start;
this is the same step for a request the running engine refuses. A slot that is
rendering is left alone, so a background render is never killed for a chat
turn.

Called through [LocalRequest](LocalRequest.md) and the `onRefused` question of
[OpenAiChatRequest](../../server/chat/OpenAiChatRequest.md), which is only
asked on an HTTP error, before anything streamed.
