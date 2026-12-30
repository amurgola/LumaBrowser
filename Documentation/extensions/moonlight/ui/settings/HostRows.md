# HostRows

`extensions/moonlight/ui/settings/HostRows.js`

The Moonlight settings tab's list of computers, drawn as the tab view's `hosts` rows: one card per host with how it is and the buttons that fit that.

## Members

- `HOST` (`moonlightHost`): a `.luma-card` with the host's name, its description and its buttons (a nested list of `ACTION`, `moonlightHostAction`, calling the view's `hostAction`).
- `TEMPLATES`: the two by name.
- `HostRows.rows(hosts)`: one row per host keyed by its id. Names are written as text, since they come from the hosts.
- `HostRows.emptyText(relay)`: what the empty list says, with the relay installed or not.
- `HostRows.describe(host)`: "On", "Not paired. Offline", or while pairing "Enter the PIN 1234 on the computer, in Sunshine's PIN page." A pairing that failed adds its reason.
- `HostRows.actionsFor(host)`: Pair for an unpaired host that is on; one Open button per app for a paired one that is on; Open its PIN page while a pairing waits (which hides the other two); Wake when offline; Remove always.

## Globals

None.
