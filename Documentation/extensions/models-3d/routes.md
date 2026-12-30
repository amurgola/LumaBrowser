# routes

`extensions/models-3d/routes.js`

REST routes entry of the 3D Models add-on, mounted by core at `/api/ext/models-3d` with the route context
(`extensionApi` from `activate`, `gateway`).

## Exports

- A factory `(context) => Router`: [ViewerRoutes](web/ViewerRoutes.md)`.create(context)`.
