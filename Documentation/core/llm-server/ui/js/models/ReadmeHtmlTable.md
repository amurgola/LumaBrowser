# ReadmeHtmlTable

`core/llm-server/ui/js/models/ReadmeHtmlTable.js`

Rebuilds a raw HTML `<table>` body as a clean `.ms-table`: cell text through ReadmeInline, `colspan` and `rowspan` kept (capped at 32), alignment kept as a class, the leading rows whose cells are all `<th>` as the `<thead>`. Missing closing tags of rows and cells are tolerated.

## Methods

- `ReadmeHtmlTable.render(body, inline)`; `''` when the body has no rows.
- `ReadmeHtmlTable.alignClass(align)`: the class attribute for `center` or `right`, else `''`.

## Globals

None.
