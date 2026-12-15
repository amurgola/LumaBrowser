# ReplyPage

`extensions/personal-hub/assistant/reply/ReplyPage.js`

Drives one tab for a channel adapter that writes through a signed-in web app: runs a snippet in the page, waits for something to appear, types with trusted keystrokes ([KeyInput](../../../../core/browser/widgets/KeyInput.md), so the app sees real typing), and posts a message only when the box holds exactly the text it was given.

`post()` is the one way a browser route sends:

1. A text with a line break is refused before anything is typed (Enter sends early in a chat box).
2. Focus the message box (fails when it is not there).
3. Clear it (Control+A, Backspace) and check it is empty.
4. Type the text.
5. Read the box back; anything but exactly the text: clear it and fail, nothing submitted.
6. Submit (Return, or the app's key with its modifiers).
7. Wait until the message shows in the conversation; when it does not, fail with "check it by hand before anything is sent again". Nothing is retried.

## Construction

`constructor({ browser, tabs, tabId, sleep?, keys? })`: the BrowserService, SessionTabs, the tab; `sleep` and `keys` are test seams.

## Methods

- `run(code)`, `call(fn, ...args)`: a snippet, or a function with JSON arguments, in the page.
- `waitFor(selector, timeout?)` -> whether it appeared.
- `waitUntil(timeout, fn, ...args)` -> whether `fn` answered true in time.
- `post({ composer, text, submit?, appeared, multiLine? })` -> `{ ok, error }`.
- `static normalize(text)`
