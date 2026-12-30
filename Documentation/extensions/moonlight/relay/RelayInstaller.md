# RelayInstaller

`extensions/moonlight/relay/RelayInstaller.js`

Installs the pinned relay release ([RelayRelease](RelayRelease.md)) into the add-on's folder, and refuses a download whose sha256 is not the pinned one.

## Methods

- `new RelayInstaller({ folders, download, extract, files, platform, arch })`: `folders` is [RelayFolders](RelayFolders.md); `download` and `extract` default to core's release download and archive extraction, and like the rest are test seams.
- `isInstalled()`: whether the program of the pinned version is on disk.
- `isInstalling()`, `progress()`: whether an install is under way, and how much of the archive has been downloaded, 0 to 1.
- `install()` -> the installed version. A second call while one install runs waits for that one. Throws `NO_BUILD` when there is no archive for this kind of computer, and `CHANGED` when the checksum differs, in which case the download is deleted.

## Why

The archive is unpacked into a staging folder and then renamed into place, so a half-unpacked program never sits where it would be started from.
