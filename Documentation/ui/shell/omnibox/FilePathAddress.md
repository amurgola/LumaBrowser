# FilePathAddress

`ui/shell/omnibox/FilePathAddress.js`

A folder or file path typed into the address bar, and the files page's address shown there as a path. `~`,
`~/Documents`, `/mnt/models`, `C:\Users`, `C:/Users` and a network share (`\\server\share`) are paths; `//host` is not. [OmniboxResolver](OmniboxResolver.md)
turns a typed path into the page's address, and [AddressBar](AddressBar.md) and [LinkAddress](../nav/LinkAddress.md) show
a files address as its folder's path. The page itself is [FilesPage](../../../core/files/FilesPage.md).

## Methods

- `FilePathAddress.isPath(text)`.
- `FilePathAddress.toUrl(text)` -> `luma://files/?path=...`, with the path as it was written; main reads it.
- `FilePathAddress.pathOf(url)` -> the path a files address names, or null for another address or one that names none.
