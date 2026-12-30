class StlMesh {
  static HEADER_BYTES = 80;
  static COUNT_BYTES = 4;
  static TRIANGLE_BYTES = 50;
  static NORMAL_BYTES = 12;
  static CORNER_FLOATS = 9;

  static parse(buffer) {
    const view = StlMesh._view(buffer);
    const triangleCount = StlMesh._triangleCount(view);
    return { triangleCount, positions: StlMesh._positions(view, triangleCount) };
  }

  static _view(buffer) {
    if (!buffer || buffer.length < StlMesh.HEADER_BYTES + StlMesh.COUNT_BYTES) throw new Error('The STL file is too short to hold a model.');
    return new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static _triangleCount(view) {
    const count = view.getUint32(StlMesh.HEADER_BYTES, true);
    const expected = StlMesh.HEADER_BYTES + StlMesh.COUNT_BYTES + count * StlMesh.TRIANGLE_BYTES;
    if (expected !== view.byteLength) throw new Error('The STL file is not a binary STL, or it is cut short.');
    return count;
  }

  static _positions(view, triangleCount) {
    const positions = new Float32Array(triangleCount * StlMesh.CORNER_FLOATS);
    let offset = StlMesh.HEADER_BYTES + StlMesh.COUNT_BYTES;
    for (let triangle = 0; triangle < triangleCount; triangle += 1) {
      const corners = offset + StlMesh.NORMAL_BYTES;
      for (let index = 0; index < StlMesh.CORNER_FLOATS; index += 1) {
        positions[triangle * StlMesh.CORNER_FLOATS + index] = view.getFloat32(corners + index * 4, true);
      }
      offset += StlMesh.TRIANGLE_BYTES;
    }
    return positions;
  }
}

module.exports = StlMesh;
