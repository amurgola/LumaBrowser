# ReplyJson

`core/text-editor/ReplyJson.js`

Reads the JSON object out of a model reply and builds the `responseFormat` for a JSON schema. Shared by the editor tools that ask for JSON (rewrite, compose and the Text Editor add-on's writing passes).

## Methods

- `parse(reply)` -> object or null: the last `{...}` object in the reply that parses, so a reply wrapped in a fence or prose still reads.
- `responseFormat(name, schema)` -> `{ type: 'json_schema', json_schema: { name, schema } }` for the side completion.
