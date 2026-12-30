# RelayConfigFile

`extensions/moonlight/relay/RelayConfigFile.js`

Writes the config file the relay is started with.

## Methods

- `new RelayConfigFile({ folders, files })`: `folders` is [RelayFolders](RelayFolders.md).
- `write({ port })`: writes the config to `folders.configFile`, making its folder when needed. It is written again before each launch.
- `RelayConfigFile.contents({ port, dataFile, logFile })` -> the config as an object.

## What the config says

- The relay listens on `127.0.0.1:<port>` only.
- Its store and its log are in the add-on's folder.
- No STUN servers (the outside servers WebRTC asks for this computer's public address): a tab streams over the relay's own port.
- The first sign-in becomes the administrator ([RelayAccount](RelayAccount.md)). The relay's "default user" mode, which needs no sign-in, is not switched on.
- A session lasts 30 days (`SESSION_SECONDS`). The relay also forgets its sessions when it stops, and the add-on signs in again on every start.
- It names itself `LumaBrowser` to the hosts it pairs with, and expects a host on port 47989 unless told otherwise.
