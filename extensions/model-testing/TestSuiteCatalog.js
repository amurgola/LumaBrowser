const BasicSuites = require('./basic/BasicSuites');
const CompatibilityGambit = require('./gambit/CompatibilityGambit');

class TestSuiteCatalog {
  static definitions() {
    return [...BasicSuites.DEFINITIONS, CompatibilityGambit.DEFINITION];
  }

  constructor({ llmServerService, chatRouter, suites = null }) {
    const deps = { llmServerService, chatRouter };
    this._suites = suites || [...BasicSuites.create(deps), new CompatibilityGambit(deps)];
  }

  describe() {
    return this._suites.map((suite) => suite.describe());
  }

  pick(suiteIds) {
    const wanted = new Set(Array.isArray(suiteIds) ? suiteIds : []);
    return this._suites.filter((suite) => wanted.has(suite.id));
  }

  results() {
    return Object.fromEntries(this._suites.map((suite) => [suite.id, suite.results()]));
  }
}

module.exports = TestSuiteCatalog;
