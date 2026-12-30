# StreamPageScripts

`extensions/moonlight/tabs/StreamPageScripts.js`

Data only: the small functions the add-on runs inside a tab of the relay. Each is sent as text and runs in the page, so none can use anything outside itself but its arguments and `screen`.

## Contents

- `call(script, args)` -> the text to run: the function applied to its arguments and to `SCREEN`.
- `SCREEN` -> `{ input, video, width, height }` once the page shows a picture, else `null`. `input` is the stream page's own input object.
- `SET_SESSION({ name, token, maxAgeSeconds })`: sets the relay's session cookie with `SameSite=Strict`.
- `STATUS` -> `{ streaming, connected, width, height, notice }`. `connected` means the page has hidden its connection notice, which it does when the host has accepted the stream; `streaming` means the picture has a size; `notice` is what the page says while the notice shows.
- `FRAME` -> `{ width, height, dataUrl }`: the current video frame as a PNG at the stream's own size.
- `CLICK({ x, y, button, count })`, `SCROLL({ x, y, deltaX, deltaY })` -> `true`, or `false` when the point is off the picture. Buttons are 0 left, 1 middle, 2 right; the wheel turns in units of 120 a notch, up and right positive.
- `TYPE({ text })`: sends the text as text, not as key presses.
- `KEYS({ events })`: sends `[{ vk, up }]` in order, `vk` being a Windows virtual-key code. Each key carries the modifiers held at that moment.

`FRAME`, `CLICK`, `SCROLL`, `TYPE` and `KEYS` answer `null` while the page is not streaming.

## Why

- They use the stream page's own `app` object, which is not a published interface. That is why the relay's version is pinned ([RelayRelease](../relay/RelayRelease.md)).
- A click waits 60 ms for the pointer to arrive and holds the button for 60 ms: a press and release in the same instant was not taken as a click by the Windows shell.
- Key events are 30 ms apart, so a program that reads the keyboard once a frame sees each of them.
