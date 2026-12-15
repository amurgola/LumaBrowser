# GroupField

`core/llm-server/ui/js/chat-ext/fields/GroupField.js`

`type: 'group'`: sub-fields stored as one nested object under `key`; the
wrapper becomes `.cm-xgroup` with a title (label row and hint dropped).

## Methods

- `field(spec)`: the `group` template with the sub-fields (through the renderer) writing into `model[key]`, which is also their sibling model.
