# PageApi

`extensions/notes/ui/page/PageApi.js`

The notes page's calls to [NotesRoutes](../../web/NotesRoutes.md), relative to the extension root one folder above the page. The block editors call the app themselves through the core [EditorClient](../../../../core/llm-server/ui/js/editor/EditorClient.md).

## Methods

- `vault()`, `tree()`, `read(path)`, `save(path, text)`, `create({ folder, title })`, `createFolder({ parent, name })`, `rename(path, title)`, `remove(path)`, `openLink(target)`, `search(query, { titlesOnly })`, `backlinks(path)`.
- Throws the app's `error` when a reply is not `success`.
