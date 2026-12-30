module.exports = {
  id: 'model-testing',
  name: 'Model Testing',
  version: '1.1.0',
  description:
    'Test what a downloaded LLM model can do. Pick a model and the tests to run from the "Model testing" tab in '
    + 'the LLM Setup area, with the tool router on, off or both. Ships with quick basic tests (math, JSON '
    + 'formatting, logic and reasoning, reading and extraction) and the LumaBrowser compatibility gambit, which '
    + 'grades a model on the real job: following instructions, conversation, driving the browser, picking tools, '
    + 'correct answers, building artifacts and finishing a turn without looping.',

  distributable: true,

  dependencies: {},

  main: './main.js',

  setupTab: {
    id: 'model-testing',
    label: 'Model testing',
    group: 'developer',
    file: './setup-ui.js',
    assets: ['./setup-ui.css', './ui/ModelTestingTab.js', './ui/TestReportCard.js'],
  },
};
