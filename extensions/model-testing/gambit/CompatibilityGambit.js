const path = require('path');
const TaskSuite = require('../suite/TaskSuite');

class CompatibilityGambit extends TaskSuite {
  static ID = 'compatibility-gambit';
  static LABEL = 'LumaBrowser compatibility gambit';
  static DESCRIPTION = 'Grades the model on the job LumaBrowser gives it: following instructions, holding a conversation, driving the browser, picking the right tool, answering correctly, building a working artifact, and finishing a turn without looping.';
  static DURATION = '30 to 60 minutes';

  static DEFINITION = {
    id: CompatibilityGambit.ID,
    label: CompatibilityGambit.LABEL,
    description: CompatibilityGambit.DESCRIPTION,
    duration: CompatibilityGambit.DURATION,
    suiteDir: path.join(__dirname, 'suite'),
    storageKey: 'core.llmServer.gambitResults',
  };

  constructor(deps) {
    super({ ...deps, definition: CompatibilityGambit.DEFINITION });
  }
}

module.exports = CompatibilityGambit;
