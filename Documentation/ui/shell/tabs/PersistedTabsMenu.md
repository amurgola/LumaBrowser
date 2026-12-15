# PersistedTabsMenu

`ui/shell/tabs/PersistedTabsMenu.js`

The persisted-tabs strip button (visible only while persisted tabs exist) and its quick view, which shows a hidden tab or switches to a visible one.

The quick view is up to three headed sections parted by a hairline: "Signed out" (tabs a detector reported signed out, first, because they need the user), "In the background" (hidden tabs, because this list is the only way to reach them) and "Open tabs". A section with no tabs is left out. Each row is the site's icon, the page title and the host under it, since titles alone ("Inbox (157)") do not say which site. A signed-out row reads "Signed out, <host>" on its second line and gives the detector's reason as its hover text; choosing it shows the tab so the user can sign in.

## Signed-out bell

While any persisted tab carries a sign-in flag (`signIn` on the tab state, from main's [SignInFlags](../../../core/browser/tab-view/SignInFlags.md)), `refreshButton` draws `.needs-sign-in` on the button and sets its title ("1 persisted tab is signed out. Click to sign in again.") and accessible name ("1 persisted tab is signed out"). The rules in `ui/shell/css/tab-strip.css` turn the bell and its count `--danger` (about 6.8:1 on `--bg-root`; the shell has only the dark theme) and ring the bell: three swings over 3.6 s when the state starts, then one short swing every 30 s while it stands. Under `prefers-reduced-motion` the bell is red and still. The moment the last flag clears, the class, title and name go back to normal.

## Methods

- `new PersistedTabsMenu({ store, popupMenu, favicons })`; `store` is the [TabStore](TabStore.md) (`keepAliveCount`, `signedOutCount`).
- `refreshButton()`, `show()`. The button is drawn by a [BoundElement](../app/BoundElement.md) mounted on `#tabStripTools` (a wrapper with a static `res-scope`, outside the tab strip's own view): `count` (the number, hidden at zero), `signedOut`, `title` and `label`, bound in index.html.
- `PersistedTabsMenu.buttonLook(signedOut)` -> `{ signedOut, title, label }`.
- `PersistedTabsMenu.build(list, favicons)` -> `{ items, map }` for [PopupMenu](../overlay/PopupMenu.md).
- `PersistedTabsMenu.signedOutPhrase(count)`: "1 persisted tab is signed out", "2 persisted tabs are signed out".
- `PersistedTabsMenu.GROUPS`, `PersistedTabsMenu.WIDTH`, `NORMAL_TITLE`, `NORMAL_LABEL`, `DEFAULT_REASON` (the hover text when a reporter gave no reason).

## Globals

Reads `window.tabAPI`.
