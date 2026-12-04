# ConversationOwnership

`core/network-sharing/webapp/public/js/shim/ConversationOwnership.js`

Decides where one web chat conversation lives. Anything already in the on-device store is the device's and keeps
working as before; everything else is the host's once the host shares its conversations with this sign-in. A new
chat goes to the host when it shares them, else stays on the device.

## Methods

- `new ConversationOwnership({ store, calls })`.
- `hostEnabled()`: `calls.enabled()`, asked once; `refresh()` asks again (each full sidebar list does, so a permission
  change applies without a reload).
- `isLocal(id)`, `ownerOf(id)`: `'local'` or `'host'` (`id` null: where a new chat goes).
