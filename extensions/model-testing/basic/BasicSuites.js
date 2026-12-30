const path = require('path');
const CoreRequire = require('../CoreRequire');
const TaskSuite = require('../suite/TaskSuite');

class BasicSuites {
  static DURATION = '1 to 3 minutes';
  static STORAGE_PREFIX = 'ext.model-testing.results.';

  static DEFINITIONS = [
    BasicSuites._definition('math', {
      label: 'Math',
      description: 'Arithmetic, fractions and percentages, and short word problems, graded on the number in the reply.',
      groupLabels: { arithmetic: 'Arithmetic', fractions: 'Fractions and percent', word: 'Word problems' },
    }),
    BasicSuites._definition('json', {
      label: 'JSON formatting',
      description: 'Asks for JSON and nothing else, then parses the reply: is it valid, is it only the JSON, and are the keys, types and values the ones asked for.',
      groupLabels: { output: 'Exact output', structure: 'Structure and types', transform: 'Extraction and repair' },
      needsCore: 'llm-server/eval/JsonAnswerCheck',
    }),
    BasicSuites._definition('logic', {
      label: 'Logic and reasoning',
      description: 'Short deductions, sequences and puzzles, and trick questions whose first answer that comes to mind is wrong.',
      groupLabels: { deduction: 'Deduction', puzzles: 'Sequences and puzzles', traps: 'Trick questions' },
    }),
    BasicSuites._definition('reading', {
      label: 'Reading and extraction',
      description: 'Questions about a short text in the prompt: finding a fact, listing what it names, and saying so when the text does not hold the answer.',
      groupLabels: { lookup: 'Finding facts', extraction: 'Extraction', restraint: 'Staying with the text' },
    }),
  ];

  static create(deps) {
    return BasicSuites.DEFINITIONS.filter(BasicSuites._isGradable).map((definition) => new TaskSuite({ ...deps, definition }));
  }

  static _definition(id, { label, description, groupLabels, needsCore = null }) {
    return {
      id,
      label,
      description,
      duration: BasicSuites.DURATION,
      quick: true,
      suiteDir: path.join(__dirname, id),
      storageKey: BasicSuites.STORAGE_PREFIX + id,
      groupLabels,
      needsCore,
    };
  }

  static _isGradable(definition) {
    if (!definition.needsCore) return true;
    try {
      CoreRequire.load(definition.needsCore);
      return true;
    } catch (_) {
      return false;
    }
  }
}

module.exports = BasicSuites;
