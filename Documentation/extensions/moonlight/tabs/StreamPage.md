# StreamPage

`extensions/moonlight/tabs/StreamPage.js`

What can be done with a stream tab from the app's side: wait until it shows a picture, take that picture, and click, scroll, type and press keys on the host. Points are pixels of the picture, as a screenshot shows them.

## Methods

- `new StreamPage({ browser, connectMs, pollMs, blankMs })`: core's browser service; the times are test seams.
- `status(tabId)` -> `{ streaming, connected, width, height, notice }`.
- `waitUntilStreaming(tabId)` -> `{ width, height }` of the picture. Callers that wait on the same tab share one wait. Throws `The stream did not start.` with what the page says after 45 s.
- `frame(tabId)` -> `{ png, width, height }`, `png` being a Buffer.
- `click(tabId, { x, y, button, double })`: `button` is `left` (default), `middle` or `right`. `x` and `y` are numbers (or numbers written as text); a missing or empty one is refused with `x and y must be numbers` instead of counting as 0.
- `scroll(tabId, { x, y, direction, amount })`: `direction` is `up`, `down` (default), `left` or `right`; `amount` is wheel notches, 3 by default.
- `type(tabId, text, { submit })`: `submit` presses Enter after the text.
- `pressKeys(tabId, combo)`: keys joined by `+`, modifiers first, such as `ctrl+shift+esc` or `f5`, read by core's [DesktopKeys](../../../core/desktop/DesktopKeys.md).

The actions throw `The stream shows no picture yet.` before there is one, and a point outside the picture, an unknown button, direction or key is an error.

## A blank stream is started again

While `waitUntilStreaming` waits, a tab that has been connected for 5 s without a picture is reloaded, and reloaded again if the new stream stays blank as long, until the 45 s are over. Sunshine learns where to send a client's video and audio from the first ping of each, and reads both into one shared address. When the two pings arrive together it can send the picture to the relay's audio port for the whole stream. A new stream draws again. The same fault can send the sound to the wrong port while the picture works, which is not detected.
