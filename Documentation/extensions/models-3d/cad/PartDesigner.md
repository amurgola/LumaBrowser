# PartDesigner

`extensions/models-3d/cad/PartDesigner.js`

One `design_3d_part` call from start to finish: build the code, measure the mesh, save it as a model, show it in the
chat and report.

## Methods

- `new PartDesigner({ compiler, store, publisher, viewerUrl })`: [ScadCompiler](ScadCompiler.md),
  [ModelAssetStore](../assets/ModelAssetStore.md), [ModelArtifactPublisher](../chat/ModelArtifactPublisher.md), and
  `viewerUrl(id)` for the address of a saved model.
- `design({ title, code, revises }, { chat, onProgress })` -> `{ success, text }`. The steps of a first install and
  "Building the part" are reported through `onProgress({ message })`.

## The report

For a part that was built:

- In a chat, the artifact's id and version. Outside one, the model id, the path of the STL file and the viewer address.
- The measurements and what is wrong with the body ([MeasurementText](../mesh/MeasurementText.md)).
- OpenSCAD's warnings and the program's own echo lines ([ScadMessages](ScadMessages.md)).
- The instruction to compare the numbers with what was asked, and to correct the part with `revises` when one is off.

A part with holes or loose pieces is still saved and shown; the report names the problem.

For one that was not built: the errors and the request to send the whole corrected program. Code that ran but drew
nothing gets its own explanation. Nothing is saved.
