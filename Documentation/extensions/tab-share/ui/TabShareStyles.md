# TabShareStyles

`extensions/tab-share/ui/TabShareStyles.js`

Tab Share's stylesheet for the main window (the tab-strip flag, the share
dialog, the settings list), added once as `<style id="ext-ts-style">`. The
add-on is distributable, so its rules travel with it instead of living in the
shared stylesheets.

## Methods

- `TabShareStyles.ensure()`: adds the style element unless it is there.

## Globals

Writes to `document.head`.
