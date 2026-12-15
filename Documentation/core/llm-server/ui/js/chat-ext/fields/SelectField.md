# SelectField

`core/llm-server/ui/js/chat-ext/fields/SelectField.js`

`type: 'select'` over `options: [{ value, label?, grouping? }]`; an unset model value
takes the first option shown. Options carrying a model's `grouping` (Game mode's and
Roleplay's image model fields) follow the options without one, in one optgroup per
family and line of the shared model tree, each named by its full one-line name
([ModelTreeOptions](../../models/ModelTreeOptions.md) `FULL_NAMES`).

## Methods

- `field({ field, model })`: the `select` template's `options` (plain ones first, then `{ label, options }` per tree group), defaulting an unset model value to the first option.
- `static options(options)`.
