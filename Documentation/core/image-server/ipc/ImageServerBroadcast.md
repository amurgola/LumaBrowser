# ImageServerBroadcast

`core/image-server/ipc/ImageServerBroadcast.js`

Relays the primary image slot's state changes and log lines to every renderer, and an install a site setup started to every renderer's model channel.

## Methods

- `ImageServerBroadcast.wire(runtimeServer)` subscribes to `state-change` and `log`.
- `ImageServerBroadcast.send(type, payload, channel?)` sends `{ type, payload }` to every live `webContents` and skips destroyed or failing ones. The channel defaults to `core.imageServer.serverEvent`. [CivitaiSiteSetup](../civitai/CivitaiSiteSetup.md) passes `core.imageServer.modelEvent`, so the Models card shows an island install as its own.
