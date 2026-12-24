# AutomationServerRoutes

`core/shell/automation/AutomationServerRoutes.js`

`AutomationServerRoutes.create(context, extensionId)` -> the extension's Express router: `GET /status`,
`POST /start` and `POST /stop` (500 when `success` is false), `GET /settings`, `POST /settings`. Without
`context.extensionApi` every route answers 503 `{ success: false, error: '<id> not activated' }`.
