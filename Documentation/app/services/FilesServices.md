# FilesServices

`app/services/FilesServices.js`

Builds the files system into `ctx.services`: `filesSettings` ([FilesSettings](../../core/files/FilesSettings.md)),
`filesService` ([FilesService](../../core/files/FilesService.md) with its parts, also published as
`global.__lumaFiles`), `filesOpener` ([FileOpener](../../core/files/FileOpener.md)), `filesWatch`
([FolderWatch](../../core/files/FolderWatch.md)) and `filesViewers`
([FilesPageViewers](../../core/files/FilesPageViewers.md)). Nothing is listed or watched until the first call.

[AppServices](AppServices.md) builds it right after the terminal services;
[CoreIpcRegistrar](../ipc/CoreIpcRegistrar.md) and [CoreMcpTools](../browser/CoreMcpTools.md) hand the services to the
page's IPC and the `files_*` tools.

## Methods

- `new FilesServices(ctx)`, `build()` -> the files service.
