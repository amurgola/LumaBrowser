class MeasurementText {
  static describe(measurements) {
    return [
      `Size ${MeasurementText._size(measurements.size)} mm (X x Y x Z)`,
      `from [${MeasurementText._point(measurements.min)}] to [${MeasurementText._point(measurements.max)}]`,
      `volume ${MeasurementText._number(measurements.volume / 1000)} cm3`,
      `surface ${MeasurementText._number(measurements.area / 100)} cm2`,
      `${measurements.triangles.toLocaleString('en-US')} triangles`,
      MeasurementText._pieces(measurements.pieces),
      MeasurementText._closed(measurements),
    ].join(', ') + '.';
  }

  static problems(measurements) {
    const problems = [];
    if (measurements.openEdges > 0) problems.push(`The surface has ${measurements.openEdges} open edges (holes), so it is not a closed body.`);
    if (measurements.sharedEdges > 0) problems.push(`${measurements.sharedEdges} edges are shared by more than two faces: shapes touch along a line or a face instead of overlapping. Make joined shapes overlap a little.`);
    if (measurements.pieces > 1) problems.push(`It is ${measurements.pieces} separate pieces. If it is meant to be one part, something is not connected.`);
    return problems;
  }

  static _size(size) {
    return size.map((value) => MeasurementText._number(value)).join(' x ');
  }

  static _point(point) {
    return point.map((value) => MeasurementText._number(value)).join(', ');
  }

  static _pieces(pieces) {
    return pieces === 1 ? '1 piece' : `${pieces} separate pieces`;
  }

  static _closed(measurements) {
    return measurements.watertight ? 'closed (watertight)' : 'NOT closed';
  }

  static _number(value) {
    return String(Math.round(value * 100) / 100);
  }
}

module.exports = MeasurementText;
