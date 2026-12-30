# FilesToolText

`core/files/FilesToolText.js`

The words the `files_*` tools ([FilesMcpTools](FilesMcpTools.md)) answer a model with: a head line in brackets that
places the answer and says what was left out, then one line per file or folder. A folder's name ends in a slash.

```
[/home/ada/Documents | 12 items | 2 hidden not shown]
Reports/  (folder, changed 2026-12-01 10:22)
report.pdf  (document, 1.20 MB, changed 2026-11-30 09:10)
```

Sizes come from [ByteLadder](../shared/format/ByteLadder.md); dates are local time.

## Methods

- `FilesToolText.entryLine(entry, { fullPath })`.
- `FilesToolText.places({ places, volumes })`: the user's folders and the drives with their free space.
- `FilesToolText.listing(listed, entries, { hiddenLeftOut })`.
- `FilesToolText.found(found, query)`: says so when the search stopped early.
- `FilesToolText.part(read)`: which characters these are, and the offset that continues them.
- `FilesToolText.size(bytes)`.
