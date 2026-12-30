class GlbSummary {
  static MAGIC = 0x46546c67;
  static JSON_CHUNK = 0x4e4f534a;
  static TRIANGLES_MODE = 4;

  static of(buffer) {
    const scene = GlbSummary._scene(buffer);
    if (!scene) return null;
    return {
      triangles: GlbSummary._triangles(scene),
      meshes: Array.isArray(scene.meshes) ? scene.meshes.length : 0,
      textures: Array.isArray(scene.textures) ? scene.textures.length : 0,
    };
  }

  static _scene(buffer) {
    if (!buffer || buffer.length < 20 || buffer.readUInt32LE(0) !== GlbSummary.MAGIC) return null;
    const length = buffer.readUInt32LE(12);
    if (buffer.readUInt32LE(16) !== GlbSummary.JSON_CHUNK || 20 + length > buffer.length) return null;
    try { return JSON.parse(buffer.toString('utf8', 20, 20 + length)); } catch (_) { return null; }
  }

  static _triangles(scene) {
    const accessors = scene.accessors || [];
    let total = 0;
    for (const mesh of scene.meshes || []) {
      for (const primitive of mesh.primitives || []) {
        if (primitive.mode != null && primitive.mode !== GlbSummary.TRIANGLES_MODE) continue;
        const counted = accessors[primitive.indices != null ? primitive.indices : (primitive.attributes || {}).POSITION];
        total += counted ? Math.floor((counted.count || 0) / 3) : 0;
      }
    }
    return total;
  }
}

module.exports = GlbSummary;
