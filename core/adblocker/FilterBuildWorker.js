const { createRequire } = require('module');
const FilterEngineCache = require('./FilterEngineCache');

class FilterBuildWorker {
  static ADAPTER_PACKAGE = '@ghostery/adblocker-electron';

  static async run(parentPort, workerData) {
    const bytes = await (workerData.refresh ? FilterBuildWorker.refresh(workerData) : FilterBuildWorker.build(workerData));
    parentPort.postMessage(bytes, [bytes.buffer]);
  }

  static async build({ cachePath, annoyances = false, rules = [] }) {
    const cache = new FilterEngineCache(cachePath);
    const finished = rules.length ? FilterBuildWorker._usable(await cache.readFinished(rules)) : null;
    if (finished) return finished;
    const fetchList = annoyances ? FilterBuildWorker._fetchOk : require('cross-fetch');
    const engine = await FilterBuildWorker._listsEngine(annoyances, fetchList, cache.libraryCaching());
    return FilterBuildWorker._finish(engine, rules, cache);
  }

  static async refresh({ cachePath, annoyances = false, rules = [] }) {
    const cache = new FilterEngineCache(cachePath);
    const engine = await FilterBuildWorker._listsEngine(annoyances, FilterBuildWorker._fetchOk);
    const lists = engine.serialize();
    if (lists.length < await cache.listsSize() / 2) throw new Error('the lists came back less than half their size');
    await cache.writeLists(lists);
    return FilterBuildWorker._finish(engine, rules, cache);
  }

  static _listsEngine(annoyances, fetchList, caching) {
    const FiltersEngine = FilterBuildWorker._filtersEngine();
    return annoyances ? FiltersEngine.fromPrebuiltFull(fetchList, caching) : FiltersEngine.fromPrebuiltAdsAndTracking(fetchList, caching);
  }

  static async _finish(engine, rules, cache) {
    if (!rules.length) return engine.serialize();
    engine.updateFromDiff({ added: rules });
    const bytes = engine.serialize();
    await cache.writeFinished(rules, bytes).catch((err) => console.warn('[adblocker] could not keep the built engine:', err.message));
    return bytes;
  }

  static _usable(bytes) {
    if (!bytes) return null;
    try {
      FilterBuildWorker._filtersEngine().deserialize(bytes);
      return bytes;
    } catch (_) {
      return null;
    }
  }

  static async _fetchOk(url) {
    const response = await require('cross-fetch')(url);
    if (!response.ok) throw new Error(`${url} answered ${response.status}`);
    return response;
  }

  static _filtersEngine() {
    const adapterRequire = createRequire(require.resolve(FilterBuildWorker.ADAPTER_PACKAGE));
    return adapterRequire('@ghostery/adblocker').FiltersEngine;
  }
}

module.exports = FilterBuildWorker;
