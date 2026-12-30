# main

`extensions/moonlight/main.js`

Main entry of the Moonlight add-on, loaded by name from the manifest. The work lives in
[MoonlightExtension](MoonlightExtension.md).

## Exports

- `activate(context)`, `deactivate()`: passed to the one MoonlightExtension instance.
- `getExtension()`: how `mcp-tools.js` reaches that instance through the require cache.
