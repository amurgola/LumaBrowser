# TurnExtrasView

`extensions/roleplay-mode/ui/TurnExtrasView.js`

What a roleplay reply shows under its body: the image placeholder while a picture is made (phase line, a preview of the stage reached, Cancel), the finished picture, the world-update line (the step running now, then a folded list of what the reply changed) and the reply's controls (redraw the image, remove the reply). One view per turn, mounted on a `.rp-turn-extras` holder (`display: contents`) at the end of the turn's `.cm-asst`; the chat shell re-rendering the turn drops it, and [RoleplayChatMode](RoleplayChatMode.md) mounts a new one from what it remembers.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `TurnExtrasView.on(asst, actions)`, `TurnExtrasView.of(asst)`: the view of a turn, made or existing.
- `showLoading(label)`, `showStage(b64, mime)`, `clearLoading()`, `showImage(image)`, `showActivity(activity)`, `hasImage()`.
- Elements: `.rp-scene-loading` (`.rp-scene-spin`, `.rp-scene-loading-t`, `.rp-scene-cancel`, which shows "Canceling image..." and calls `actions.cancelImage`), `.rp-scene-img`, `.rp-activity` (with `ul.rp-activity-list` in a `details`), `.rp-img-actions`. Parts not in use are hidden rather than removed. The activity spinner sits in a `display: contents` `.rp-activity-spin-slot` that carries its `res-display`, since the shared `UiParts.spinner` takes no display condition.
