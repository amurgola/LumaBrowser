module.exports = {
  id: 'site-extensions',
  name: 'Site Extensions',
  version: '1.0.0',
  description: 'Change how a site works with your own per-site scripts: right-click a page or a tab, say what should change, and the script runs on every visit',
  distributable: true,
  dependencies: {
    required: {
      'core:database': {
        tables: [
          { name: 'site_extensions' },
        ],
      },
      'core:browser': {
        reason: 'Run each site extension in the pages of its site, and read the page while one is written',
      },
    },
  },

  navigationBar: {
    label: 'Site Extensions',
    tooltip: 'Site Extensions',
    icon: 'code',
    panel: {
      location: 'right-panel',
      htmlFile: './panel.html',
    },
  },

  main: './main.js',
  renderer: './renderer.js',

  chatModes: {
    file: './chat-modes.js',
  },

  chatUi: {
    file: './chat-ui.js',
    assets: ['./ui/BuilderChatHooks.js'],
  },
};
