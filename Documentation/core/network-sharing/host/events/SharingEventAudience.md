# SharingEventAudience

`core/network-sharing/host/events/SharingEventAudience.js`

Who may see a sharing event and what goes on the wire.

## Methods

- `canSee(event, credential, flags)`: false without `flags.shareNotifications`; true for a host-wide alert
  (`owner` null); for a conversation event only when `event.owner === credential.id` and the credential is not
  an owner principal ([AuthPrincipal](../../../shared/auth/AuthPrincipal.md)`.isOwner`: a core API key, which any number
  of devices may share).
- `viewFor(event, flags)`: the event without `owner`; a `/dashboard-ui` path becomes `/` for a client without
  `shareDashboard`, so a tap never lands on a refused page.
