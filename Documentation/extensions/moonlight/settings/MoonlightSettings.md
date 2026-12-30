# MoonlightSettings

`extensions/moonlight/settings/MoonlightSettings.js`

The Moonlight extension's stored settings: where the relay listens, the picture a stream asks a host for, and what agents may do.

## Methods

- `new MoonlightSettings(db)`: `db` is the extension's own database service, or `null` for defaults only with nothing saved.
- `read()` -> the stored values over the defaults.
- `save(patch)` -> the settings as they are after the save. Unknown keys and values that do not fit are dropped without an error.
- `MoonlightSettings.sizeOf(resolution)`: `'1920x1080'` -> `{ width, height }`.

## Settings

- `port` (47821, 1024 to 65535): the port of 127.0.0.1 the relay answers on. The address of a kept tab holds it.
- `autoStart` (on): start an installed relay with the app, so kept tabs come back by themselves.
- `agentAccess` (on): the `moonlight_*` tools work for chat and MCP clients.
- `resolution` (`1920x1080`): one of `1280x720`, `1920x1080`, `2560x1440`, `3840x2160`. A host set to follow its client takes it as its screen size.
- `frameRate` (60): 30, 60 or 120.
- `bitrateKbps` (10000, 500 to 150000).
