# FileCrumbs

`ui/files/FileCrumbs.js`

A folder's path as the steps that lead to it, each a folder one can go to: "Home", "Documents", "Reports". A folder
inside the user's home starts at Home, a Windows path at its drive ("C:"), a Windows network path at its share
(`\\server\share`), any other at "Computer", the top of the file system. The page draws them above the list ([FilesView](FilesView.md)).

## Methods

- `FileCrumbs.of(folder, { home })` -> `[{ label, path }]`, the folder itself last.
- `FileCrumbs.parentOf(folder)` -> the folder it is in, or null at the top.
- `FileCrumbs.nameOf(folder)` -> its last name.
- `FileCrumbs.separatorOf(folder)`: a backslash for a Windows path, a slash for any other.

## Globals

None.
