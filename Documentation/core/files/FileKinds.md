# FileKinds

`core/files/FileKinds.js`

The kind of thing a file is, read from its name's extension: the one table the files system, its page and its tools
share. The kinds are `document`, `text`, `sheet`, `image`, `video`, `audio`, `archive`, `code`, `app` and `model`, with
`folder` for a folder and `file` for anything else. Each has a `fx-kind-<kind>` symbol in the sprite of the
[files page](../../ui/files/files.md) and a word in [FileText](../../ui/files/FileText.md); a new kind needs all three.

## Methods

- `FileKinds.of(name)` -> the kind.
- `FileKinds.extension(name)`: lowercased, without its dot; empty for a name with none, a dotfile such as `.bashrc`
  included.
- `FileKinds.isKind(value)`.
- Constants: `EXTENSIONS` (kind -> extensions), `NAMES` (every kind), `FOLDER`, `OTHER`.
