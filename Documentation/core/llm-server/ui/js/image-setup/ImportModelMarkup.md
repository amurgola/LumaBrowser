# ImportModelMarkup

`core/llm-server/ui/js/image-setup/ImportModelMarkup.js`

Template of the Import custom image model modal, drawn by [ImportModelModal](ImportModelModal.md).

## Members

- `MARKUP`: the dialog with its bindings: `name` (`#impName`), `baseType` (`#impBase`, options `baseOptions`, change calls `baseChanged`), the prompt style row (`#impStyleRow`, `#impStyle` bound to `promptStyle` with `styleOptions`, shown while there are options, with `#impStyleNote`), the Qwen-Image-Edit and Anima notes (shown for their base), the From URL / From local file tabs (`data-tab`, the `tab` variable picks the active button and body; clicks call `setTab`), `url` (`#impUrl`), the picked file's name and path (`fileName`, `filePath` as the title), Pick file (`pickFile`), the error line and Import (`submitLabel`, disabled while `busy`, calls `submit`).
- `BASES`: the base architectures as `{ value, label }` options, the default first.

## Globals

None.
