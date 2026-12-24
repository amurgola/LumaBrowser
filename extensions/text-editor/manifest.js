module.exports = {
  id: 'text-editor',
  name: 'Text Editor',
  version: '0.4.0',
  description: 'A writing assistant: suggestions as you type, rewrites, @ prompts, and a memory of long documents (characters, chapters, summaries).',
  dependencies: {
    required: {
      'core:browser': {},
      'core:database': {
        tables: [{ name: 'te_documents' }, { name: 'te_sections' }, { name: 'te_entities' }, { name: 'te_digests' }],
      },
    },
    optional: {
      'ext:personal-hub': {
        reason: 'Find people, contexts, conversations and tasks to @mention, and give the model their context',
      },
    },
  },
  main: './main.js',
  renderer: './renderer.js',
  routes: { file: './routes.js' },
  distributable: true,
};
