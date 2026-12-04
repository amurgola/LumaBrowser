# SignInFlags

`core/browser/tab-view/SignInFlags.js`

Sign-in flags on persisted tabs. Core does not judge whether a site is signed in; a detector does (the Hub's [ConnectionMonitor](../../../extensions/personal-hub/connections/ConnectionMonitor.md), a Site APIs run through [SignedOutTabFlag](../../../extensions/site-apis/runtime/SignedOutTabFlag.md)) and reports it here. While any reporter holds a flag on a tab, the tab's state carries `signIn` and the strip's persisted-tabs button turns red ([PersistedTabsMenu](../../../ui/shell/tabs/PersistedTabsMenu.md)).

## Methods

- `new SignInFlags({ registry, channel })`; built by [TabViewManager](../TabViewManager.md), which exposes `reportSignInNeeded(tabId, report)` and `clearSignInNeeded(tabId, reporter)`. Extensions call the same two methods on `context.browser` ([BrowserService](../BrowserService.md)).
- `report(tabId, { reporter, reason })` -> `{ success, changed }`. Only a persisted (`keepAlive`) tab can be flagged; `reporter` is required (clipped to 64 characters), `reason` is clipped to 200. A repeat of the same reason from the same reporter changes nothing and sends nothing; otherwise the tab's state is broadcast.
- `clear(tabId, reporter)` -> `{ success, changed }`. Withdraws that reporter's flag only; the tab stays flagged while another reporter holds one.
- `dropAll(entry)`: [PersistedTabs](PersistedTabs.md) calls it when a tab stops being persisted; the caller broadcasts.
- `SignInFlags.summary(entry)` -> `null` or `{ reason, reporters }`: the reason of the latest report and every reporter in report order. [TabStateChannel](TabStateChannel.md) puts it on each serialized tab as `signIn`, so `tab:state`, `getPersistedTabs` and `getAllTabs` all carry it.

## Lifetime

The flags live on the [TabEntry](TabEntry.md) (`signInReports`), so they survive the tab being hidden or moved to another window and disappear with the entry when the tab is destroyed. A persisted tab revived after a crash ([PersistedTabs](PersistedTabs.md) `revive`) is a new entry with a new id and starts clean; the detectors flag it again on their next check. Flags are not saved: after a restart the detectors report again.

## Why core does not detect sign-out itself

A persisted tab on a sign-in URL is not proof of a lost session: Google and Microsoft apps pass through their sign-in hosts on every load (the Hub waits 15 s before believing it), and a generic "looks like a login page" rule would turn the bell red for sites the user never signed in to. A red bell that is wrong teaches the user to ignore it, so only the detectors that know their apps report.
