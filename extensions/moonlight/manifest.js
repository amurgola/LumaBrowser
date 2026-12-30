module.exports = {
  id: 'moonlight',
  name: 'Moonlight',
  version: '1.0.0',
  description: 'Open a computer that runs Sunshine or Apollo in a tab: use it from here and let an agent drive it.',
  dependencies: {
    required: {
      'core:database': {},
      'core:browser': {},
    },
  },
  ui: { 'settings-tab': { label: 'Moonlight', tabId: 'moonlight' } },
  main: './main.js',
  renderer: './renderer.js',
  mcpTools: { file: './mcp-tools.js' },
  distributable: true,
};
