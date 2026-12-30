# HttpAuthPrompts

`core/browser/http-auth/HttpAuthPrompts.js`

Answers HTTP authentication (basic, digest, proxy) with a sign-in prompt in the window of the tab that asked.
Without a listener on Electron's `login` event every challenge is cancelled and the page stays on its 401.

## Methods

- `new HttpAuthPrompts({ logins, getTabViewManager })`: `logins` is an [HttpAuthLogins](HttpAuthLogins.md).
- `listen(app)`: hears `app`'s `login` event, which covers every page and session
  ([SessionSetup](../../../app/ready/SessionSetup.md)).
- `attachTabs(tvm)`: follows each tab's navigations, its closing and its move to another window
  ([TabSurfaces](../../../app/browser/TabSurfaces.md)).
- `onLogin(event, webContents, details, authInfo, callback)`: one request that wants credentials.
- `stateFor(tabId)` -> `{ requestId, host, isProxy, realm, insecure, refused, loginGone, logins, locked }` or null.
- `windowOf(requestId)`: the window that owns the asking tab, or null.
- `signIn(requestId, { username, password, loginId })`, `cancel(requestId)`: the user's answer.

Every change is pushed to the tab's window as `http-auth:state` `{ tabId, prompt }`.

## Rules

- **Who gets a prompt**: a tab that is not silent, in a live window. A silent (agent) tab, a pop-up window and a
  request with no page are left to Electron, which cancels them.
- **Which requests may ask**: a proxy's, a navigation's (a frame's too), or one to the origin of the page the tab
  shows (`entry.url`, the committed address the address bar shows). Anything else a page embeds from another origin is
  cancelled without a prompt: over that page it would read as the page's own sign-in, the reason Chrome stopped too.
- **One line per tab**: the first challenge shows, the next one after it is answered. Requests of the page that want
  the same sign-in (same host, port, realm and scheme) share one prompt and get the one answer, as in Chrome.
- **Cancelled by**: a new main-frame navigation or the tab closing (all of the tab's), and Stop, which only fires
  `did-stop-loading` (the challenges of a navigation; the page still on show may have one of its own).
- **Refused**: asked again for the same thing after an answer (`firstAuthAttempt` false) the prompt says so.
- A picked login that is locked or deleted by the time Sign in is pressed keeps the prompt open (`loginGone`).
- There is no timeout: a tab in the background waits until the user comes to it, as in other browsers.

The typed password is held only for the call to the `login` callback; it is not logged, stored or sent to the shell.
