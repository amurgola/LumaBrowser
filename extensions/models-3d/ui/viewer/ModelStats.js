import * as THREE from 'three';

export default class ModelStats {
  static of(object) {
    let triangles = 0;
    let vertices = 0;
    object.traverse((node) => {
      const geometry = node.geometry;
      if (!geometry || !geometry.getAttribute('position')) return;
      const corners = geometry.getAttribute('position').count;
      vertices += corners;
      if (node.isMesh) triangles += (geometry.index ? geometry.index.count : corners) / 3;
    });
    return { triangles: Math.round(triangles), vertices, size: ModelStats._size(object) };
  }

  static _size(object) {
    object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(object);
    if (box.isEmpty()) return [0, 0, 0];
    const size = box.getSize(new THREE.Vector3());
    return [size.x, size.y, size.z];
  }
}
