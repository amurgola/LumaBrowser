# ViewerRoutes

`extensions/models-3d/web/ViewerRoutes.js`

Controller for `/api/ext/models-3d`.

## Routes

- `GET /models` -> `{ models }`, newest first.
- `GET /models/:id` -> the record.
- `GET /models/:id/source` -> `{ source }`, the OpenSCAD code or null.
- `GET /models/:id/file`: the model file, with its format's content type; 404 for an unknown id.
- `DELETE /models/:id` -> `{ removed }`.
- Everything else comes from the add-on's `ui` folder, so the page is at `/viewer/` and three.js at `/vendor/three/`.

The JSON routes answer `{ success: true, data }`, or status 400 with `{ success: false, error }` (an unknown id too).

## Methods

- `ViewerRoutes.create(context)`: the express Router. It also puts the gateway's address into `gatewayInfo`, which
  [ViewerTabs](ViewerTabs.md) needs: the routes are the only place core hands it over.

## Decisions

- Page files and model files are sent with `Cache-Control: no-store`, so the page always matches the app that serves
  it.
- A model file is sent relative to its folder with dot files allowed: express refuses an absolute path that runs
  through a dot folder, and the data folder can sit under one (`~/.config`).
