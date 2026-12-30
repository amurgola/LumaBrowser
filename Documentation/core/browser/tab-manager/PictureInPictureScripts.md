# PictureInPictureScripts

`core/browser/tab-manager/PictureInPictureScripts.js`

The in-page scripts [TabPictureInPicture](../tab-view/TabPictureInPicture.md) runs in each frame of a tab.

## Members

- `survey()` -> script answering `{ floating, playing, area }` for the frame's document.
- `enter()` -> script floating the chosen video, answering `{ success, error? }`.
- `exit()` -> script bringing the floating video back, answering the same.

The chosen video is the largest on the page that is playing, has a picture (`videoWidth`) and does not set
`disablePictureInPicture`; none when the document forbids it (`pictureInPictureEnabled`). Videos inside a shadow root
are not found.
