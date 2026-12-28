# MainFileDetector

`core/llm-server/ui/js/code/start/MainFileDetector.js`

Finds the file a folder's work starts from, so an editor opened on the folder can open on it instead of on nothing.
Used by the Code surface ([CodeEditor](../CodeEditor.md)) and the extension editor window
([ExtensionEditor](../../../../../shell/ui/extension-editor/ExtensionEditor.md)).

## Method

`MainFileDetector.find(folder, { expected }?)` -> the file's path relative to the folder, or `null`.

- `folder`: `{ list(dir), read(path) }`. `list('')` answers the top level as `[{ name, path?, type, size? }]`
  (`type` is `file` or `dir`); `read` answers a file's text or null. Both may be async. A failure counts as nothing
  there, so `find` never throws.
- `expected`: file names at the top level the caller knows this kind of folder starts from, tried first, in order
  (the extension editor passes `manifest.js`).

## What it tries, in order

1. **What the caller expects**, when the file is there (even empty).
2. **A main that the folder names**: `main` (else `module`, else a string `bin`) in `package.json`, or the
   `main: '...'` of a LumaBrowser extension's `manifest.js`. The file must exist; `.js` is tried when the name has
   no extension. A path that leaves the folder, is absolute, or points into built output (`dist`, `build`, `out`,
   `node_modules`) is ignored: that is not where the work is done.
3. **Well-known names at the top level**, best rank first: `main`, `index`, `app`, `server`, `program` in any of
   the code extensions (`js`, `mjs`, `cjs`, `ts`, `jsx`, `tsx`, `py`, `go`, `rs`, `rb`, `php`, `java`, `cs`, `c`,
   `cpp`, `lua`; the name ranks first, then the extension), then `index.html`, `script.js`, `manifest.js`,
   `style.css`. Names match without regard to case (`Main.java`, `Program.cs`). An empty file is passed over for
   one with something in it, so a script made of an empty `script.js` and a filled `style.css` opens on the
   styles; an empty one is taken only when every match is empty. A listing without sizes counts every file as
   filled.
4. **The same names under `src/`.**
5. **The folder's only file**, dot files and folders aside, whatever it is called.

Nothing found is an answer too: the editor then shows its start page ([StartText](StartText.md)).

## How little it looks at

The top level's listing (which the caller usually has already), at most one read (`package.json`, then
`manifest.js`, only when present) and at most one more listing (the folder of a named main, or `src`). No file
contents are scanned and no folder is walked.
