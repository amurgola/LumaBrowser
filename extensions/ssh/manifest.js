module.exports = {
  id: 'ssh',
  name: 'SSH',
  version: '1.0.0',
  description:
    'Save SSH connections to your servers and let the chat agent, MCP clients and the REST API run commands on '
    + 'them. Connections are opened when first used and kept alive; passwords are sealed by the OS keychain.',
  distributable: true,

  dependencies: {
    required: {
      'core:database': {},
    },
  },

  main: './main.js',

  routes: {
    file: './routes.js',
  },

  mcpTools: {
    file: './mcp-tools.js',
  },

  setupTab: {
    id: 'ssh',
    label: 'SSH',
    file: './setup-ui.js',
    assets: ['./setup-ui.css', './ui/SshConnectionsTab.js', './ui/SshConnectionCard.js', './ui/SshConnectionForm.js'],
  },
};
