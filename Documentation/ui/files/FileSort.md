# FileSort

`ui/files/FileSort.js`

The order the files page shows entries in: folders before files, then by the chosen column, with the name deciding
between equals. Names sort the way a person reads them ("file2" before "file10"), ignoring case. Turning the order
round leaves the folders first.

## Methods

- `FileSort.sort(entries, { by, descending })` -> a new list; `by` is one of `COLUMNS` (`name`, `modified`, `size`,
  `kind`), and an unknown one sorts by name.

## Globals

None.
