# RelayRelease

`extensions/moonlight/relay/RelayRelease.js`

Data only: the one release of the relay (moonlight-web-stream, GPL-3.0) the add-on installs, with the file name and the sha256 of each platform's archive.

## Contents

- `VERSION` (`3.1.1`), `PROJECT_URL`, `DOWNLOAD_BASE` (the GitHub release's download folder).
- `ARCHIVES`: `{ file, sha256 }` keyed by platform and processor: `linux-x64`, `linux-arm64` (both the static musl builds), `darwin-x64`, `darwin-arm64`, `win32-x64`.
- `PACKAGE_FOLDER` (`package`): the folder every archive unpacks to, holding the program and its `static` pages.
- `archiveFor(platform, arch)` -> `{ file, sha256, url }`, or `null` when the project publishes no build for that computer.
- `programName(platform)`: `web-server.exe` on Windows, else `web-server`.

## Why

The version is pinned because the tools call into the relay's stream page ([StreamPageScripts](../tabs/StreamPageScripts.md)).
