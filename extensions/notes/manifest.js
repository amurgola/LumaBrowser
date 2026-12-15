module.exports = {
  id: 'notes',
  name: 'Notes',
  version: '0.1.0',
  distributable: false,
  description: 'Markdown notes in a folder on disk, with [[links]] between them, the notes that link here, and search.',
  dependencies: {
    required: {
      'core:browser': {},
      'core:database': {},
    },
  },
  main: './main.js',
  renderer: './renderer.js',
  routes: { file: './routes.js' },
};
