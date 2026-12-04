# PasskeyShim

`core/browser/PasskeyShim.js`

Page source that suppresses unsolicited passkey prompts, so Windows never pops
its modal "Sign in with a passkey" dialog over the app on page load, and answers
password-credential calls the way Chrome with an empty password store does.

## Methods

- `PasskeyShim.SOURCE` is the self-invoking main-world page script (a string).
  It is idempotent (guarded by a non-enumerable `window.__lumaPasskeyShim`) and
  never throws into the page.

## Behaviour

- `PublicKeyCredential.isConditionalMediationAvailable()` resolves `false`,
  which well-behaved sites check before asking.
- `navigator.credentials.get()` with `publicKey` and either
  `mediation: 'conditional'` or no active user gesture returns a promise that
  stays pending, like a user who never picks the autofill entry. It rejects
  only when the site's `AbortSignal` aborts (with the signal's reason, or an
  `AbortError` DOMException).
- A passkey request backed by a user gesture, and any non-passkey request, go
  to the native `get`. The patched `get` reports `function get() { [native code] }`.
- When the native `get`, `store` or `preventSilentAccess` fails with
  `NotSupportedError: Error connecting to Credential Management service.`
  (Electron has no Credential Manager, so every password or federated
  credential call fails that way), the call resolves `null`, `undefined` and
  `undefined` instead: what Chrome answers when no password is saved. Any other
  outcome, and a synchronous throw (as a rejection), reaches the page unchanged.
  The wrapped `store` and `preventSilentAccess` also report native code.

## Why

GitHub, Google and Microsoft call `credentials.get()` with conditional
mediation on load, meaning "offer my passkey in the username autofill". Chrome
shows that inline; Electron has no autofill UI, so the request falls through to
the OS and Windows opens a modal dialog on every visit, stealing the foreground
from the user or the desktop agent. A sign-in the user starts by clicking still
reaches Windows Hello.

Sign-in pages use the Credential Management API for "remember my password":
Facebook's login page calls it on load, and in Electron each call rejected
(seen as `ErrorUtils caught an error: Error connecting to Credential Management
service.` in its console), a failure no Chrome produces. A site whose sign-in
step awaits `store()` could stall on it.

Injected with ChromeObjectShim by the identity layer in every frame (sign-in
widgets are often cross-origin iframes) and by `webview-preload.js`, so it must
stay a plain string with no requires.
