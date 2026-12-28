const path = require('path');
const CodeTurnBuilder = require('./turn/CodeTurnBuilder');
const BuildStatePersister = require('./turn/BuildStatePersister');
const CodeDelegate = require('./CodeDelegate');

class CodeModeDescriptor {
  static MODE_ID = 'code';

  static ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 18l6-6-6-6"/><path d="M8 6l-6 6 6 6"/></svg>';

  static SETUP_SCHEMA = {
    title: 'New Code session',
    subtitle: 'Open a folder on disk, create a new project, or build a brand-new LumaBrowser extension.',
    submitLabel: 'Start',
    fields: [
      {
        key: 'kind',
        label: 'What do you want to do?',
        type: 'select',
        options: [
          { value: 'project', label: 'Open a project folder' },
          { value: 'new', label: 'Create a new project' },
          { value: 'build', label: 'Build a new LumaBrowser extension' },
        ],
      },
      {
        key: 'projectPath',
        label: 'Project folder',
        type: 'text',
        browse: 'directory',
        required: true,
        placeholder: 'C:\\Users\\you\\projects\\my-app',
        showIf: { key: 'kind', equals: 'project' },
      },
      {
        key: 'projectName',
        label: 'Project name',
        type: 'text',
        required: true,
        hint: 'The name of the new folder.',
        placeholder: 'my-app',
        showIf: { key: 'kind', equals: 'new' },
      },
      {
        key: 'location',
        label: 'Create in',
        type: 'text',
        browse: 'directory',
        required: true,
        showIf: { key: 'kind', equals: 'new' },
      },
      {
        key: 'name',
        label: 'Extension name',
        type: 'text',
        hint: '(optional)',
        placeholder: 'Reading Time',
        showIf: { key: 'kind', equals: 'build' },
      },
      {
        key: 'task',
        label: 'What should it do?',
        type: 'textarea',
        requiredIf: { key: 'kind', equals: 'build' },
        hint: 'Optional for a project: leave it empty to go straight to the editor.',
        placeholder: 'e.g. Add input validation to the signup form, or an extension that adds a "Reading time" badge.',
      },
    ],
  };

  static workspaceRoot(sessions, { conversationId, meta }) {
    const data = (meta && meta.data) || {};
    const projectPath = data.projectPath && String(data.projectPath).trim();
    if (projectPath) return { root: projectPath, label: path.basename(projectPath) };
    const s = sessions.get(conversationId);
    if (s && s.dir) return { root: s.dir, label: s.id || 'Extension' };
    const build = data.build;
    return build && build.dir ? { root: build.dir, label: build.id || 'Extension' } : null;
  }

  static create(context, sessions, dockedTabs = null) {
    const turns = new CodeTurnBuilder({ context, sessions, dockedTabs });
    const persister = new BuildStatePersister({ context, sessions });
    return {
      id: CodeModeDescriptor.MODE_ID,
      label: 'Code',
      icon: CodeModeDescriptor.ICON,
      description: 'Build a LumaBrowser extension (or write code) with an agent that validates as it goes.',
      requirements: ['llm'],
      chatUiUrl: context.chat.uiUrl('chat-ui.js'),
      setupSchema: CodeModeDescriptor.SETUP_SCHEMA,
      workspaceRoot: (args) => CodeModeDescriptor.workspaceRoot(sessions, args),
      buildTurn: (args) => turns.build(args),
      postProcess: (args) => persister.run(args),
      delegate: CodeDelegate.spec(),
    };
  }
}

module.exports = CodeModeDescriptor;
