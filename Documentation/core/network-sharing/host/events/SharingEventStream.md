# SharingEventStream

`core/network-sharing/host/events/SharingEventStream.js`

One client's `GET /sharing/events` connection (a [CredentialSseStream](CredentialSseStream.md) on
`shareNotifications`).

## Behaviour

- Replays [SharingEventLog](SharingEventLog.md)`.since(id)` for the `Last-Event-ID` header, or `?lastEventId=`
  for clients that cannot set it, then follows new events.
- Each event goes out as `id: <id>`, `event: luma`, `data: <SharingEventAudience.viewFor(event)>`, only when
  [SharingEventAudience](SharingEventAudience.md)`.canSee` allows it for the credential as it is at that moment.
- Refusal: 403 `Notifications are not shared with this client.`
