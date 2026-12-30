# ViewerPage

`extensions/models-3d/ui/viewer/ViewerPage.js`

The 3D viewer page served at `/api/ext/models-3d/viewer/` (`index.html`, `viewer.css`). It ties the 3D view
([ModelScene](ModelScene.md)) to the panel beside it ([ViewerPanel](ViewerPanel.md)).

## The page's files

- `index.html`: the canvas and the panel's host. It links the app's `tokens.css` and `luma-components.css` and loads
  `/llm-ui/resonant.js` from the gateway, and its import map gives `three` and `three/addons/` the
  [vendored copy](../vendor/three.md).
- `viewer.css`: the canvas fills the tab and the panel floats over its top left corner. Colours are the app's tokens,
  so the page follows the light and dark themes. Its own classes start with `m3-`.

## Address

- `?model=<id>`: opens that saved model. Without it the page starts empty.
- `&embed=1`: the form a chat artifact frames ([ModelArtifactDocument](../../chat/ModelArtifactDocument.md)): a
  narrower panel with its details folded, and no saved models or Open a file.

## Methods

- `new ViewerPage({ location, api })`; the file starts one itself when the page loads it.
- `start()`: accepts dropped files, opens the model the address names and, unless embedded, lists the saved models.

## What it does

- A saved model is read through [ViewerApi](ViewerApi.md), parsed by [ModelLoaders](ModelLoaders.md), counted by
  [ModelStats](ModelStats.md) and worded by [ModelFacts](ModelFacts.md). Its file can be downloaded as it is.
- A file the user drops or picks is read in the page. It is not saved and not sent anywhere. A drop works in the
  embedded form too.
- A model whose format has no real lengths can be downloaded as an STL at a height in millimetres
  ([StlExport](StlExport.md)).
- A file that cannot be shown leaves the reason in the panel. Where the window has no WebGL (graphics acceleration
  off, a remote session) the panel says that when the page opens and again on every attempt to open a model.
- Removing the saved model that is on show leaves it in the view and takes its download link away, since the file is
  gone. When the removal fails, the link stays and the panel says why.
