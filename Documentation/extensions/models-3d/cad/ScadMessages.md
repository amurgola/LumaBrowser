# ScadMessages

`extensions/models-3d/cad/ScadMessages.js`

Picks what matters out of what OpenSCAD printed while building. Cache counts and font and locale notices are dropped.

## Methods

- `ScadMessages.read(lines)` -> `{ errors, warnings, echoes, empty }`: at most 30 lines of each kind. `empty` is true
  when the engine said the top level object is empty, which means the code ran and drew nothing.

The engine names its own in-memory file in its messages (`in file /part.scad`). That is taken out, since whoever wrote
the code never saw a file of that name; the line number stays.
