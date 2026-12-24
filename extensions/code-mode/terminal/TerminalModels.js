class TerminalModels {
  static rows(router) {
    return TerminalModels._listed(router)
      .filter((model) => model && model.ref && model.role !== 'helper')
      .map((model) => ({
        ref: model.ref,
        label: model.label || model.ref,
        name: model.displayName || model.label || model.ref,
        isLocal: !!model.isLocal,
      }));
  }

  static find(router, ref) {
    return TerminalModels.rows(router).find((row) => row.ref === ref) || null;
  }

  static nameOf(router, ref) {
    const row = ref ? TerminalModels.find(router, ref) : null;
    return row ? row.name : (ref || '');
  }

  static defaultRef(router) {
    try { return router && router.listModels ? (router.listModels().defaultRef || null) : null; } catch (_) { return null; }
  }

  static _listed(router) {
    try {
      const listed = router && router.listModels ? router.listModels() : null;
      return listed && Array.isArray(listed.models) ? listed.models : [];
    } catch (_) {
      return [];
    }
  }
}

module.exports = TerminalModels;
