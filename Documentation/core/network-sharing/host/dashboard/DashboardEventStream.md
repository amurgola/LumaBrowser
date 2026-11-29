# DashboardEventStream

`core/network-sharing/host/dashboard/DashboardEventStream.js`

One mirrored Dashboard page's `GET /sharing/dashboard/events` (a
[CredentialSseStream](../events/CredentialSseStream.md) on `shareDashboard`): every
[RemoteDashboard](RemoteDashboard.md)`.subscribe` message as an `event: ipc` frame with `{ channel, payload }`.
Nothing is replayed; the page reads fresh data on load. The page's [RemoteIpc](../../webapp/public/js/dashboard/RemoteIpc.md)
hands each frame to the subscribers of its channel.
