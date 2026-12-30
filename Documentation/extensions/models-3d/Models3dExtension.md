# Models3dExtension

`extensions/models-3d/Models3dExtension.js`

The active 3D Models add-on: the chat model designs parts as OpenSCAD code that is built on this computer, has a
textured model made from a picture on the graphics card, and a viewer shows the result or any 3D file.

## Methods

- `new Models3dExtension({ baseDir, tools })`: both are test seams (defaults: `AppPaths.appBaseDir()` and
  [mcp-tools](mcp-tools.md)).
- `activate(context)`: builds the services, binds `designer`, `shower` and `generator` to the tools, registers the
  Setup tab's actions, and returns `{ store, tabs, gatewayInfo, designer, shower, generator, engine, setup }`. The
  routes use the first three. A core without `context.setupTab` gets no install page; the tools still work.
- `deactivate()`: unbinds the tools, after which each call is refused with a plain line, stops a weights download in
  flight and closes the 3D engine (`TrellisEngine.close()`), which ends a model being made and keeps one that was
  still waiting for its card from starting. What is on disk stays. An engine install in flight
  cannot be stopped and finishes by itself.

## How it fits together

- **Tools:** `design_3d_part` goes to [PartDesigner](cad/PartDesigner.md), `generate_3d_model` to
  [ModelGenerator](engine/ModelGenerator.md), `show_3d_model` to [ModelShower](assets/ModelShower.md) ([Models3dToolSet](tools/Models3dToolSet.md),
  [Models3dToolCalls](tools/Models3dToolCalls.md)).
- **Building a part:** [ScadCompiler](cad/ScadCompiler.md) runs the code on a thread
  ([ScadWorker](cad/ScadWorker.md)) with the engine [ScadRuntime](cad/ScadRuntime.md) installs on first use.
  [StlMesh](mesh/StlMesh.md) and [MeshMeasurements](mesh/MeshMeasurements.md) measure the result, so the model gets
  numbers to check its own work against.
- **A model from a picture:** [TrellisEngine](engine/TrellisEngine.md) runs TRELLIS.2 (Microsoft, MIT weights) on
  trellis.cpp, a C++ and GGML server of the same shape as sd-server, so there is no Python runtime. For each job it
  takes a graphics card ([EngineGpu](engine/EngineGpu.md)), starts the server, runs the job and stops the server. On a
  computer with one card the chat model leaves it for that time, through `context.chat.beginExclusiveImage` and
  `endExclusiveImage`; a core without them keeps the chat model where it is. No job starts while the Setup tab is
  installing the engine or downloading the weights.
- **Setup:** the "3D Models" tab ([setup-ui](setup-ui.md)) installs that engine and downloads its weights (16.5 GB)
  through [EngineSetupActions](engine/EngineSetupActions.md). The OpenSCAD engine needs no page; it installs itself on
  first use.
- **Saved models:** every part, every generated model and every file shown through the tool is kept by [ModelAssetStore](assets/ModelAssetStore.md).
- **In the chat:** [ModelArtifactPublisher](chat/ModelArtifactPublisher.md) saves an HTML artifact whose page frames
  the viewer ([ModelArtifactDocument](chat/ModelArtifactDocument.md)).
- **The viewer:** a page this add-on serves ([ViewerRoutes](web/ViewerRoutes.md),
  [ViewerPage](ui/viewer/ViewerPage.md)), drawn with the vendored [three.js](ui/vendor/three.md) and opened in a tab by
  [ViewerTabs](web/ViewerTabs.md).

When the local API is off, a tab address cannot be made. A finished part is still worth its file path, so the report
then says `no address (<reason>)` in place of the address instead of failing.

## Why the artifact is HTML

The owner chose an HTML artifact over a new core artifact type for 3D models, so the chat's artifact code needed no
change and the add-on stays self-contained. It costs two things:

- The artifact panel opens an HTML artifact as source above preview, so the user sees the small page's source as well
  as the model.
- The artifact holds no geometry, only a frame on this computer's viewer. Where the viewer cannot be reached (a share
  link, the web app) it shows a line of text instead of the model.

## Verified (2026-12-30)

The image-to-3D engine is covered by unit tests with stand-ins only, plus two live checks: the Setup tab draws, and
`generate_3d_model` says the engine is not installed when it is not. **trellis-server has never been started by this
code and no model has been generated.** Its launch flags and jobs API come from the project's README and a reading of
its source. The first real run waits for the owner's go-ahead.
