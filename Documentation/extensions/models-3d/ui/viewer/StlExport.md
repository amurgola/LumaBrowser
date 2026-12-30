# StlExport

`extensions/models-3d/ui/viewer/StlExport.js`

Writes the model in the view as a binary STL for a slicer: Z up, in millimetres, at the height the user asked for. It
is offered for models whose format has no real lengths, such as GLB; an STL or 3MF is not rewritten.

## Methods

- `StlExport.toBlob(standing, heightMm)`: a Blob of the STL. `standing` is [ModelScene](ModelScene.md)`.standingModel()`.
- `StlExport.toBytes(standing, heightMm)`: the same as a `DataView`.

The export works on a copy under a frame that turns and scales it, so the model in the view stays as it was. Width and
depth are scaled by the same factor as the height. Nothing is repaired: a model with holes gives an STL with holes.
