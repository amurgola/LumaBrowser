# PreviewSource

`core/code-preview/PreviewSource.js`

Says which file of the project folder a page address stands for, so a console
line from the preview can be opened in the editor.

## Methods

- `PreviewSource.pathFor(url, root)`: the root-relative path (`src/app.js`),
  or `''` when the address is not a file of the folder.

The address must be http(s) on this machine (`127.0.0.1`, `localhost`,
`[::1]`), any port: the preview's own server maps one to one, and a
development server the project runs (Vite, a static server) is matched by its
path when a file of that name exists in the folder. The query is ignored, a
folder address stands for its `index.html`, and a path that leaves the folder
([ContainedPath](../shared/fs/ContainedPath.md)) is not a file of it.

A development server that transforms its sources reports lines of the
transformed code, so the line can be off there; the file is still the right
one.
