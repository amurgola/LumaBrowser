const CoreRequire = require('../CoreRequire');

const SettingsMapStore = CoreRequire.load('database/SettingsMapStore');

class SuiteResultStore extends SettingsMapStore {
  static ROUTER_STATES = [null, 'off', 'on'];
  static UNRECORDED_SLOT = 'unrecorded';

  byModel() {
    return Object.fromEntries(Object.entries(this._read()).map(([modelPath, stored]) => [modelPath, SuiteResultStore._records(stored)]));
  }

  save(modelPath, entry) {
    if (!modelPath || !SuiteResultStore._isWorthKeeping(entry)) return null;
    const record = SuiteResultStore._toRecord(entry);
    const entries = this.all();
    const slots = { ...SuiteResultStore._slots(entries[modelPath]), [SuiteResultStore._slotOf(record.toolRouter)]: record };
    if (slots.on && slots.off) delete slots[SuiteResultStore.UNRECORDED_SLOT];
    entries[modelPath] = slots;
    this._write(entries);
    return record;
  }

  static _isWorthKeeping(entry) {
    const report = entry && entry.report;
    return !!report && !!report.coverage && report.coverage.ran !== 0;
  }

  static _toRecord(entry) {
    const { raw, ...summary } = entry.report;
    const toolRouter = summary.meta && summary.meta.toolRouter;
    return {
      report: summary,
      ranAt: entry.ranAt || new Date().toISOString(),
      canceled: !!entry.canceled,
      toolRouter: toolRouter === 'on' || toolRouter === 'off' ? toolRouter : null,
    };
  }

  static _slots(stored) {
    if (!stored || typeof stored !== 'object') return {};
    return stored.report ? { [SuiteResultStore.UNRECORDED_SLOT]: stored } : stored;
  }

  static _slotOf(toolRouter) {
    return toolRouter || SuiteResultStore.UNRECORDED_SLOT;
  }

  static _records(stored) {
    const slots = SuiteResultStore._slots(stored);
    return SuiteResultStore.ROUTER_STATES
      .map((toolRouter) => ({ toolRouter, record: slots[SuiteResultStore._slotOf(toolRouter)] }))
      .filter(({ record }) => record && record.report)
      .map(({ toolRouter, record }) => ({ report: record.report, ranAt: record.ranAt, canceled: !!record.canceled, toolRouter }));
  }
}

module.exports = SuiteResultStore;
