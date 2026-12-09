# SourceBundle

`tools/vm-test/SourceBundle.js`

Packs what a VM test sends: `git ls-files --cached --others --exclude-standard`, minus tracked files deleted in
the working tree, as they are on disk (uncommitted changes included), into a `.tgz` with `tar`. About 12,700 files
and 20 MB, about 1 s. Part of [VmTestRun](VmTestRun.md).

## Methods

- `create({ root, file })`: resolves `{ file, fileCount, bytes }`.
