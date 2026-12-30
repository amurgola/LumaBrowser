export default class ModelFacts {
  static KINDS = { part: 'Part built from OpenSCAD code', generated: 'Made from a picture', file: 'Opened file' };

  static subtitle(format, kind) {
    return [String(format || '').toUpperCase(), ModelFacts.KINDS[kind] || ''].filter(Boolean).join(' · ');
  }

  static rows(stats, { millimetres = false, measurements = null } = {}) {
    return [
      { label: millimetres ? 'Size (mm)' : 'Size (file units)', value: stats.size.map((length) => ModelFacts._number(length)).join(' x ') },
      { label: 'Triangles', value: stats.triangles.toLocaleString('en-US') },
      ...(measurements ? ModelFacts._measured(measurements) : []),
    ].map((row) => ({ key: row.label, ...row }));
  }

  static _measured(measurements) {
    return [
      { label: 'Volume', value: `${ModelFacts._number(measurements.volume / 1000)} cm3` },
      { label: 'Closed body', value: measurements.watertight ? 'Yes' : 'No' },
      { label: 'Pieces', value: String(measurements.pieces) },
    ];
  }

  static _number(value) {
    return String(Math.round(value * 100) / 100);
  }
}
