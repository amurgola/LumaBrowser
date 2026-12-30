# HttpAuthPrompt

`ui/shell/http-auth/HttpAuthPrompt.js`

The "Sign in to <host>" prompt under the address bar, in the chrome overlay's 'auth' layer. Main
([HttpAuthPrompts](../../../core/browser/http-auth/HttpAuthPrompts.md)) decides what each tab's prompt says; only the
active tab's is on screen.

## Methods

- `new HttpAuthPrompt({ store, addressBar, bounds, openPasswords })`.
- `install()`: hears `httpAuthAPI.onState` and asks for the active tab's prompt.
- `onTabSwitched()`: shows what is known, then asks main (a window that took the tab over has heard nothing yet).
- `onPageMoved()`: the same when a panel covered or uncovered the page. The prompt hides while Settings is open, and
  a vault unlocked there brings its logins in when it returns.
- `render()`: shows or hides the layer. The layer takes the keyboard once, when the prompt appears (`takeKeyboard`).
- `HttpAuthPrompt.surface(p)`: the prompt as a `signIn` surface ([OverlayUi](../../../core/browser/ui/overlay/OverlayUi.md)).
- `handleAction(payload)`: `auth-unlock` opens Settings > Passwords. Sign in and Cancel go from the overlay to main.
- `size`: how many tabs have an open prompt.

When the prompt on show is answered or cancelled the keyboard goes back to the page
([KeyboardHolder](../keyboard/KeyboardHolder.md)).

## Globals

Reads `window.httpAuthAPI`, `window.chromeOverlayAPI`.
