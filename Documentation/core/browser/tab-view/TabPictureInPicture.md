# TabPictureInPicture

`core/browser/tab-view/TabPictureInPicture.js`

Floats a tab's main playing video in Chromium's picture-in-picture window and brings it back.

## Methods

- `new TabPictureInPicture(registry)`.
- `state(tabId)` -> `{ available, active }`: a playing video can float; one of the tab's videos floats now.
- `toggle(tabId)` -> `{ success, error? }`: brings back a floating video, else floats the largest playing one. The
  error is a sentence for the user.

Every frame of the tab (`mainFrame.framesInSubtree`) runs
[PictureInPictureScripts](../tab-manager/PictureInPictureScripts.md) for its own document, so same-origin frames and
players embedded from another site are covered the same way. Scripts run as a user gesture, which
`requestPictureInPicture` requires. A frame that fails or does not answer within `SURVEY_MS` (300 ms) is passed over,
because the tab's menu waits for the answer.

## Callers

`TabViewManager.pictureInPictureState` and `togglePictureInPicture` (IPC `tab-view:pip-state`, `tab-view:pip-toggle`;
`tabAPI.getPictureInPicture`, `togglePictureInPicture`).
