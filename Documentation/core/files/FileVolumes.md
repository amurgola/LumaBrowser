# FileVolumes

`core/files/FileVolumes.js`

The drives worth showing in a file explorer, picked from everything [DiskProbe](../llm-server/diagnostics/DiskProbe.md)
reports.

- On Windows every drive is shown, as "Games (D:)", or "D:" without a label.
- Elsewhere only devices (`/dev/...`) and network shares are, and not where they are mounted for the system
  (`SYSTEM_MOUNTS`: `/boot`, `/var`, `/tmp` and the like; `/run/media/` is the user's). A device mounted in several places
  (btrfs subvolumes) is shown once, at its shortest mount. The root is called "Computer".

A probe that fails gives an empty list.

## Methods

- `new FileVolumes({ probe, platform })`.
- `list()` -> `[{ label, path, totalBytes, freeBytes }]`, by path; a size that is not known is null.
