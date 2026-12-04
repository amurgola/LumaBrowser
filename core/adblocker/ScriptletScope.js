class ScriptletScope {
  static wrap(script) {
    return `try{${script}\n}catch(_){}`;
  }

  static install(blocker) {
    const getCosmeticsFilters = blocker.getCosmeticsFilters;
    blocker.getCosmeticsFilters = function getScopedCosmeticsFilters(...args) {
      const filters = getCosmeticsFilters.apply(this, args);
      if (!filters || !Array.isArray(filters.scripts)) return filters;
      return { ...filters, scripts: filters.scripts.map((script) => ScriptletScope.wrap(script)) };
    };
    return blocker;
  }
}

module.exports = ScriptletScope;
