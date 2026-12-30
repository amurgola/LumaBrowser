# RelayFolders

`extensions/moonlight/relay/RelayFolders.js`

Where the relay lives on disk: the installed program, and beside it the files that outlast an upgrade.

## Methods

- `new RelayFolders({ root, platform })`: `root` is the add-on's own folder, by default `defaultRoot()`.
- `RelayFolders.defaultRoot({ env, electron })`: `moonlight` inside `LUMA_DATA_DIR` when that is set (tests, a second profile), else inside the app's `userData` folder.
- `archivePath(fileName)`: where a downloaded archive is put, `<root>/relay/<fileName>`.

## Paths

- `installDir`: `<root>/relay/<version>`, one folder per version, so a new release never runs over the old program.
- `stagingDir`: the install folder's name with `.staging` after it, where an archive is unpacked first.
- `packageDir`: the folder the program runs in, since it finds its pages in `static` beside it. `program`: the program itself.
- `configFile`: `<root>/config.json`, the config the relay is started with ([RelayConfigFile](RelayConfigFile.md)).
- `dataFile`: `<root>/data.json`, the relay's own store: its user, the hosts and the keys each was paired with.
- `logFile`: `<root>/relay.log`.
