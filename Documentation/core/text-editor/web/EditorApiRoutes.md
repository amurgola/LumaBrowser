# EditorApiRoutes

`core/text-editor/web/EditorApiRoutes.js`

Controller for `/api/editor`, what every text editor in the app calls. It only routes to [EditorService](../EditorService.md). A tool call is aborted when the page drops the request ([ClientAbortSignal](../../shell/rest-gateway/ClientAbortSignal.md)), which is how a keystroke cancels a suggestion still being written. [GatewayServices](../../../app/services/GatewayServices.md) mounts it.

## Methods

- `EditorApiRoutes.PREFIX`: `/api/editor`.
- `EditorApiRoutes.create(service)` -> an express Router with:
  - `GET /capabilities` and `PUT /capabilities` (body `{ enabled?, model? }`): the capabilities, and the user's choice.
  - `GET /models`: the model list.
  - `POST /tools/:name` (body `{ context, args }`): runs an editor tool.
  - `POST /mentions` (body `{ query, context }`): searches the @mentions.
  - `POST /mentions/context` (body `{ item, context }`): the text for one mention.
  - Every answer is `{ success: true, data }`, or status 400 with `{ success: false, error }`.
