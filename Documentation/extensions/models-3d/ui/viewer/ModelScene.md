# ModelScene

`extensions/models-3d/ui/viewer/ModelScene.js`

The 3D view on the page's canvas: one model standing on a grid under soft studio light, turned with the mouse. The
canvas is drawn by [three.js](../vendor/three.md), not by a view.

## Methods

- `new ModelScene(canvas)`: throws where the window has no WebGL; [ViewerPage](ViewerPage.md) turns that into a line in
  the panel.
- `show(object, { zUp })`: replaces the model on show, turns a Z up file to Y up, centres it, sets it on the ground,
  lays the grid and frames it. A new model always starts in `shaded`, as the panel's buttons do. The geometry, materials and textures of the model before are disposed of.
- `setMode(mode)`: `shaded` (the model's own materials), `clay`, `wireframe` or `normals`. The model's own materials
  are remembered and put back.
- `setGrid(shown)`, `resetView()`.
- `standingModel()`: the model as it stands in the view (Y up, on the ground), for [StlExport](StlExport.md); null
  when nothing is shown.
- `draw()`: one frame.

## Decisions

- **It draws only when something changed** (a drag, a resize, a mode, a new model). There is no animation loop, so an
  open viewer costs nothing at rest.
- The grid and the camera distance follow the model's size, since a file's units can be anything.
- The pixel ratio is capped at 2.
