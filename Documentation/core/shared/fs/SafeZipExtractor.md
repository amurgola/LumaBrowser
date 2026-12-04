# SafeZipExtractor

`core/shared/fs/SafeZipExtractor.js`

Unpacks a zip that may be hostile (a Chrome Web Store download, a sideloaded
add-on, a runtime release asset) without letting it write or point outside the
destination. Built on `yauzl`.

## Methods

- `SafeZipExtractor.extract(zipPath, { dir })` extracts into `dir`, creating it
  if needed. `dir` must be absolute (`Target directory is expected to be
  absolute` otherwise). Rejects on a corrupt archive and on any of:
  - `Archive entry escapes the destination: <path>`: a folder already in the
    destination is a link to somewhere else.
  - `Archive symlink "<name>" points outside the destination`
  - `Archive symlink "<name>" points at nothing inside the archive`
  - `Archive symlink "<name>" collides with another entry`
  - `Symlink target too long: <name>` (over 4096 bytes)

  Unix file modes are kept (a runtime binary stays executable); entries with no
  mode get 0644, folders 0755. `__MACOSX/` entries are skipped.

## How it stays safe

- Entry names that are absolute or contain `..` are refused by yauzl.
- Symlink entries are not created as they are read. Every folder and file is
  written first, so no entry can be written through a link the archive made.
  The links are then created together and each is resolved with `realpath`;
  one that leaves the destination, or dangles, fails the extraction and all
  of the archive's links are removed again.
- A path that is already a symlink in the destination is replaced, not
  written through.

## Why

It replaces the `extract-zip` package, which created symlink entries in
archive order and so allowed arbitrary file writes (a link entry followed by a
file entry beneath it). That package has no fixed release. Links that stay
inside the archive are still honoured because Linux runtime zips ship
`libfoo.so -> libfoo.so.1` links.

The call shape matches `extract-zip`, so the `extractZip` test seams on
[ChromeStoreInstaller](../../chrome-extensions/store/ChromeStoreInstaller.md)
and [ExtensionZipInstaller](../../shell/extension-admin/ExtensionZipInstaller.md)
are unchanged.
