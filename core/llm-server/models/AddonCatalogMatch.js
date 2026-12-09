class AddonCatalogMatch {
  static entryFor(model, entries) {
    const fileName = AddonCatalogMatch._fileName(model);
    if (!fileName) return null;
    const sameKind = (Array.isArray(entries) ? entries : []).filter((entry) => entry && entry.kind === model.kind);
    return sameKind.find((entry) => entry.file && entry.file.filename === fileName)
      || sameKind.find((entry) => AddonCatalogMatch._patternMatches(entry.filePattern, fileName))
      || null;
  }

  static _fileName(model) {
    const weights = model && Array.isArray(model.weights) ? model.weights[0] : null;
    return String((weights && weights.name) || '');
  }

  static _patternMatches(pattern, fileName) {
    if (typeof pattern !== 'string' || !pattern) return false;
    try {
      return new RegExp(pattern, 'i').test(fileName);
    } catch (_) {
      return false;
    }
  }
}

module.exports = AddonCatalogMatch;
