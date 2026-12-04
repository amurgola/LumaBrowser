# SignedOutTabFlag

`extensions/site-apis/runtime/SignedOutTabFlag.js`

Puts a Site APIs sign-out where the user sees it. Runs happen in a silent replay tab, but the user signs in through the site's persisted tab (same partition and origin), so that is the tab flagged in the browser's [SignInFlags](../../../core/browser/tab-view/SignInFlags.md): the strip's persisted-tabs button turns red and the quick view lists the tab under "Signed out".

## Methods

- `new SignedOutTabFlag({ browser, findTab, logger })`. `browser` is `context.browser`; `findTab(site)` answers the site's persisted tab (SiteApisExtension passes `SiteApiService.persistedTabFor`).
- `start()` listens to tab navigations; `stop()` stops and withdraws every flag (deactivation).
- `signedOut(site, reason)`: called by [LoginCheck](LoginCheck.md) on every signed-out finding, not only the first, so a flag withdrawn by a sign-in attempt that did not take comes back on the next run. Reports `{ reporter: 'site-apis', reason: '<site> needs a sign-in: <reason>' }`. Without a persisted tab nothing is flagged.
- `signedIn(site)`: called by `LoginCheck.markOk` after every successful run; clears the site's flags.
- `SignedOutTabFlag.isSignInPage(site, url)`: the site's own sign-in patterns or LoginCheck's built-in table.

## Clearing on sign-in

A flagged tab that has been on a sign-in page and then lands back on the site's origin counts as signed in again and its flag is withdrawn, so the bell returns to normal without waiting for the next run. A navigation inside the site that never passed a sign-in page does not clear it: a site that shows its sign-in form at an ordinary address stays flagged until a run succeeds.

An app older than the sign-in flags has no `reportSignInNeeded`; the flag then does nothing and the desktop notice ([SignedOutNotice](SignedOutNotice.md)) still stands.
