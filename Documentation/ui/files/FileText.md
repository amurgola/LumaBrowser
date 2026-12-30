# FileText

`ui/files/FileText.js`

The words the files page shows for a file or a folder, and the lines about the list as a whole. Sizes come from
[ByteFormatter](../../core/llm-server/ui/js/format/ByteFormatter.md).

## Methods

- `FileText.kind(entry)`: "Folder", "Image (PNG)", "ZST file" for a kind it has no word for, "File" without an
  extension.
- `FileText.size(entry)`: empty for a folder.
- `FileText.modified(modifiedMs, now)`: "Today 14:02", "Yesterday 09:10", day, month and time this year, the date with
  its year before that; empty when not known.
- `FileText.folderStatus({ shown, total, hidden, query, outOf })`: the line under a folder; with a filter typed it
  offers the search in the folders inside. `outOf` is how many entries the folder holds when only the first of them were
  listed (else 0), and the line then says so.
- `FileText.searchStatus({ found, query, folder, complete })`: the line under search results.
- `FileText.empty({ query, searched })`: what an empty list says.
- `FileText.items(count)`, `FileText.KINDS`.

## Globals

None.
