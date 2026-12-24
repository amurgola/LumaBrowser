# Building a LumaBrowser extension

An extension is a folder with a `manifest.js`. It can add a settings tab, a side panel, REST routes and tools the AI can call. LumaBrowser runs it with the same rights as the app, so install only extensions you trust.

To start from a working skeleton, open Settings > Extensions, choose **+**, then **New Extension**. Restart the app after editing it.

## A small example

```
my-extension/
  manifest.js    what it is and what it needs
  main.js        runs in the main process
  renderer.js    draws its UI in the app window
  mcp-tools.js   tools for the AI (optional)
  routes.js      REST routes (optional)
```

### manifest.js

```js
module.exports = {
  id: 'my-extension',
  name: 'My Extension',
  version: '1.0.0',
  description: 'Says hello',
  dependencies: {
    required: { 'core:database': {} },
  },
  ui: { 'settings-tab': { label: 'My Extension', tabId: 'my-extension' } },
  main: './main.js',
  renderer: './renderer.js',
  mcpTools: { file: './mcp-tools.js' },
  routes: { file: './routes.js', prefix: '/api/my-extension' },
};
```

- `id` and `name` are required. Write the id in lower case with dashes.
- `routes` and `mcpTools` are optional: leave out what you do not use.
- `loadPriority` sets the start order. Lower starts first, and the default is 100.

### main.js

```js
module.exports = {
  async activate(context) {
    const { ipc, db } = context;
    ipc.handle('getGreeting', async () => db.get('greeting', 'Hello'));
    ipc.handle('setGreeting', async (event, text) => db.set('greeting', text));
    return { greet: () => db.get('greeting', 'Hello') };
  },
  async deactivate() {
    // Stop timers and close servers here.
  },
};
```

What `activate` returns is the extension's API. Its own routes and the extensions that depend on it receive it.

### renderer.js

The app looks for `window.__ext_` followed by the id, with dashes written as underscores.

```js
(function () {
  const HTML = '<div class="luma-field">'
    + '<label class="luma-field-label">Greeting</label>'
    + '<input class="luma-field-input" id="my-ext-greeting">'
    + '</div>';

  window.__ext_my_extension = {
    async activate(context) {
      const tab = context.slotManager.register('settings-tab', 'my-extension', HTML, {
        label: 'My Extension',
        tabId: 'my-extension',
      });
      const input = tab.querySelector('#my-ext-greeting');
      input.value = await context.ipcBridge.invoke('ext.my-extension.getGreeting');
      input.addEventListener('change', () => {
        context.ipcBridge.invoke('ext.my-extension.setGreeting', input.value);
      });
    },
  };
})();
```

A handler named `getGreeting` in main.js is called as `ext.my-extension.getGreeting` from the renderer.

## What the context gives you

You receive only what the manifest declares under `dependencies`. Put what you cannot work without in `required`, and the rest in `optional`.

| Declare | You get |
|---|---|
| `core:database` | `context.db`: `get`, `set` and `delete` for settings; `query` and `run` for the tables you list |
| `core:browser` | `context.browser`: tabs and pages |
| `core:llm-service` | `context.llm`: the user's AI models |
| `ext:other-id` | `context.extensions['other-id']`: that extension's API |

To use a table, name it in the declaration: `'core:database': { tables: [{ name: 'my_notes' }] }`.

Always available: `context.ipc`, `context.logger`, `context.extensionId` and `context.extensionDir`. Check `context.logger` before using it, as it can be empty.

## Tools for the AI

```js
module.exports = {
  tools: [{
    name: 'say_hello',
    description: 'Greets a person by name.',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Who to greet' } },
      required: ['name'],
    },
  }],
  handler: async (toolName, args) => ({
    content: [{ type: 'text', text: `Hello, ${args.name}` }],
  }),
};
```

Set `mutating: true` on a tool that changes something or sends data off the computer, so the user is asked first.

## REST routes

```js
const express = require('express');

module.exports = function createRoutes(context) {
  const router = express.Router();
  router.get('/greeting', (req, res) => {
    res.json({ success: true, greeting: context.extensionApi.greet() });
  });
  return router;
};
```

With the prefix above, this answers at `/api/my-extension/greeting` on the local API.

## Package and install

1. Zip the folder. `manifest.js` must be at the top of the zip, or inside one folder.
2. Open Settings > Extensions, choose **+**, then **Install from .zip**.
3. The extension starts at once. If it cannot, the app says so and tries again at the next start.

Installing a zip with the same id replaces the older version.
