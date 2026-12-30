# OverlaySignIn

`core/browser/ui/overlay/OverlaySignIn.js`

The handlers of the HTTP sign-in prompt in a ChromeOverlay layer, registered by [OverlayView](OverlayView.md) and
named by [OverlaySignInTemplates](OverlaySignInTemplates.md).

## Methods

- `new OverlaySignIn(api, current)`: `api` is `window.overlayAPI`, `current()` the surface on show.
- `handlers()`:
  - `useLogin`: a saved login fills the username; its id stands for the password, which stays in main (the box reads
    "Saved password").
  - `signInTyped`: typing in either box drops that id, so what is typed is what is sent.
  - `signInKey`: Enter in a box signs in, Escape cancels; Enter on a button is the button's own.
  - `signIn`, `signInCancel`: `overlayAPI.signIn` / `cancelSignIn` with the prompt's `requestId`.

The password is cleared from the page as soon as it is sent.
