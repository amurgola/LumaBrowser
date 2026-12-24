# EditorApiRoutes

`core/text-editor/web/EditorApiRoutes.js`

Controller for `/api/editor`, what every text editor in the app calls. It has one route per row of [EditorApiCalls](EditorApiCalls.md), the call table the terminal bridge answers from too, and only routes to [EditorService](../EditorService.md). A tool call is aborted when the page drops the request ([ClientAbortSignal](../../shell/rest-gateway/ClientAbortSignal.md)), which is how a keystroke cancels a suggestion still being written. [GatewayServices](../../../app/services/GatewayServices.md) mounts it.

## Methods

- `EditorApiRoutes.PREFIX`: `/api/editor`.
- `EditorApiRoutes.create(service)` -> an express Router with:
  - `GET /capabilities` and `PUT /capabilities` (body `{ enabled?, model? }`): the capabilities, and the user's choice.
  - `GET /models`: the model list.
  - `POST /tools/:name` (body `{ context, args }`): runs an editor tool.
  - `POST /mentions` (body `{ query, context }`): searches the @mentions.
  - `POST /mentions/context` (body `{ item, context }`): the text for one mention.
  - Every answer is `{ success: true, data }`, or status 400 with `{ success: false, error }`.

## Selection actions (2026-12-23)

- `POST /actions` with `{ context }` -> `{ actions: [{ id, label, working }] }` ([EditorService](../EditorService.md)`.selectionActions`). An action is run with `POST /tools/rewrite` and `args.action` set to its id.
