# SettingsGuides

`core/shell/settings/SettingsGuides.js`

Reads the in-app guides the Settings panel shows. The files are in
`core/shell/settings/guides/`, inside `core/` because the packaged app leaves the
documentation folders out. The API guide is online (lumabyte.com/apis), so
`extensions-guide.md` is the only one.

## Methods

- `read(type)` `{ success: true, content }`, or `{ success: false, error: 'Guide file not found' }`
  for a type not in `FILES`.

## Keeping the guide true

The test parses every JavaScript example in the guide and runs its manifest through
[ManifestValidator](../extensions/ManifestValidator.md). Update the guide when the
manifest, the `activate` context or the zip install changes.
