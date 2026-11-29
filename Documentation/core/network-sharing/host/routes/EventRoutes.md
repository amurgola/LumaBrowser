# EventRoutes

`core/network-sharing/host/routes/EventRoutes.js`

`/sharing` event routes. Routing only.

## Methods

- `new EventRoutes(service, auth)`; `mount(router)` adds `GET /events` (`requireBrowserCredential`, so a bearer,
  `?token=` or the web client's cookie): a new [SharingEventStream](../events/SharingEventStream.md) per request.
