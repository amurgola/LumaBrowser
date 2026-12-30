# ImportantRuleGuard

`core/adblocker/ImportantRuleGuard.js`

Makes the per-site off switch hold against `$important` rules, the lists' and the user's.

## Methods

- `ImportantRuleGuard.install(blocker, isSiteOff)` wraps the blocker's `match`: an `$important` match is let through
  when `isSiteOff(host)` is true for the page that made the request. Returns the blocker.

## Why

The library checks `$important` rules before any exception, so `@@*$domain=<host>` (see
[AdblockerService](AdblockerService.md), "Per-site off switch") does not reach them. Every other rule stays with the
exception filters.

The page's host comes from the referrer in Electron's request details, as in the library itself: its request object
keeps only hashes of the host.
