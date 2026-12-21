const RoleplayUiFiles = [
  './ui/CastFaces.js',
  './ui/DialogueText.js',
  './ui/DraftAssist.js',
  './ui/GalleryArtifacts.js',
  './ui/GalleryView.js',
  './ui/GearSection.js',
  './ui/OverlayHost.js',
  './ui/PipelineResultsView.js',
  './ui/PipelineTest.js',
  './ui/RoleplayChatMode.js',
  './ui/RoleplayData.js',
  './ui/RoleplayPageAssets.js',
  './ui/RoleplayTemplates.js',
  './ui/RosterView.js',
  './ui/ScenePrompts.js',
  './ui/SetupSchema.js',
  './ui/StoryEdits.js',
  './ui/StoryModels.js',
  './ui/StoryStore.js',
  './ui/TurnBodyView.js',
  './ui/TurnExtrasView.js',
  './ui/TurnPictures.js',
  './ui/UserTurnActions.js',
];

const RoleplayLabFiles = [
  './ui/lab/LabConsoleView.js',
  './ui/lab/LabDimensionsView.js',
  './ui/lab/LabOverrides.js',
  './ui/lab/LabSettings.js',
  './ui/lab/LabSteps.js',
  './ui/lab/LabStepsView.js',
  './ui/lab/LabTextView.js',
  './ui/lab/RoleplayLab.css',
  './ui/lab/RoleplayLab.js',
];

module.exports = {
  id: 'roleplay-mode',
  name: 'Roleplay Mode',
  version: '1.2.9',
  description:
    'Adds an interactive scene-and-character roleplay mode to the LLM chat: '
    + 'scenarios, characters with generated/uploaded avatars, navigable scene '
    + 'backgrounds, and auto-generated images with character responses.',

  distributable: true,

  dependencies: {
    optional: {
      'core:llm-service': {},
      'core:database': {},
    },
  },

  chatUi: {
    file: './chat-ui.js',
    assets: ['./roleplay.css', './rp-lab.js', './shared.js', './timeline.js', ...RoleplayUiFiles, ...RoleplayLabFiles],
  },

  settings: { label: 'Roleplay', tabId: 'roleplay-mode', htmlFile: './settings.html' },

  main: './main.js',
  renderer: './renderer.js',
};
