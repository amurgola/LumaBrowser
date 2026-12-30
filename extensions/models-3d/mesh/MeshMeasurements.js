class MeshMeasurements {
  static CORNER_FLOATS = 9;

  static of(positions) {
    const triangles = Math.floor(positions.length / MeshMeasurements.CORNER_FLOATS);
    const bounds = MeshMeasurements._bounds(positions);
    const edges = MeshMeasurements._edges(positions, triangles);
    return {
      triangles,
      ...bounds,
      volume: Math.abs(MeshMeasurements._signedVolume(positions, triangles)),
      area: MeshMeasurements._area(positions, triangles),
      openEdges: edges.open,
      sharedEdges: edges.shared,
      watertight: triangles > 0 && edges.open === 0 && edges.shared === 0,
      pieces: edges.pieces,
    };
  }

  static _bounds(positions) {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let index = 0; index < positions.length; index += 1) {
      const axis = index % 3;
      if (positions[index] < min[axis]) min[axis] = positions[index];
      if (positions[index] > max[axis]) max[axis] = positions[index];
    }
    if (!positions.length) return { min: [0, 0, 0], max: [0, 0, 0], size: [0, 0, 0] };
    return { min, max, size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]] };
  }

  static _signedVolume(positions, triangles) {
    let total = 0;
    for (let triangle = 0; triangle < triangles; triangle += 1) {
      const o = triangle * MeshMeasurements.CORNER_FLOATS;
      total += positions[o] * (positions[o + 4] * positions[o + 8] - positions[o + 5] * positions[o + 7])
        - positions[o + 1] * (positions[o + 3] * positions[o + 8] - positions[o + 5] * positions[o + 6])
        + positions[o + 2] * (positions[o + 3] * positions[o + 7] - positions[o + 4] * positions[o + 6]);
    }
    return total / 6;
  }

  static _area(positions, triangles) {
    let total = 0;
    for (let triangle = 0; triangle < triangles; triangle += 1) {
      const o = triangle * MeshMeasurements.CORNER_FLOATS;
      const ux = positions[o + 3] - positions[o], uy = positions[o + 4] - positions[o + 1], uz = positions[o + 5] - positions[o + 2];
      const vx = positions[o + 6] - positions[o], vy = positions[o + 7] - positions[o + 1], vz = positions[o + 8] - positions[o + 2];
      total += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    }
    return total;
  }

  static _edges(positions, triangles) {
    const corners = MeshMeasurements._cornerIds(positions, triangles);
    const uses = new Map();
    const groups = MeshMeasurements._newGroups(corners.count);
    for (let triangle = 0; triangle < triangles; triangle += 1) {
      const [a, b, c] = [corners.ids[triangle * 3], corners.ids[triangle * 3 + 1], corners.ids[triangle * 3 + 2]];
      for (const [from, to] of [[a, b], [b, c], [c, a]]) {
        const key = from < to ? from * corners.count + to : to * corners.count + from;
        uses.set(key, (uses.get(key) || 0) + 1);
      }
      MeshMeasurements._join(groups, a, b);
      MeshMeasurements._join(groups, b, c);
    }
    let open = 0;
    let shared = 0;
    for (const count of uses.values()) {
      if (count === 1) open += 1;
      else if (count > 2) shared += 1;
    }
    return { open, shared, pieces: MeshMeasurements._countGroups(groups) };
  }

  static _cornerIds(positions, triangles) {
    const ids = new Uint32Array(triangles * 3);
    const seen = new Map();
    for (let corner = 0; corner < triangles * 3; corner += 1) {
      const key = `${positions[corner * 3]},${positions[corner * 3 + 1]},${positions[corner * 3 + 2]}`;
      let id = seen.get(key);
      if (id === undefined) { id = seen.size; seen.set(key, id); }
      ids[corner] = id;
    }
    return { ids, count: seen.size };
  }

  static _newGroups(count) {
    const parent = new Uint32Array(count);
    for (let index = 0; index < count; index += 1) parent[index] = index;
    return parent;
  }

  static _root(parent, index) {
    let root = index;
    while (parent[root] !== root) root = parent[root];
    while (parent[index] !== root) { const next = parent[index]; parent[index] = root; index = next; }
    return root;
  }

  static _join(parent, first, second) {
    const a = MeshMeasurements._root(parent, first);
    const b = MeshMeasurements._root(parent, second);
    if (a !== b) parent[b] = a;
  }

  static _countGroups(parent) {
    let count = 0;
    for (let index = 0; index < parent.length; index += 1) if (parent[index] === index) count += 1;
    return count;
  }
}

module.exports = MeshMeasurements;
