import * as THREE from 'three';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';

export default class StlExport {
  static toBlob(standing, heightMm) {
    return new Blob([StlExport.toBytes(standing, heightMm)], { type: 'model/stl' });
  }

  static toBytes(standing, heightMm) {
    return new STLExporter().parse(StlExport._forPrinting(standing, heightMm), { binary: true });
  }

  static _forPrinting(standing, heightMm) {
    const height = new THREE.Box3().setFromObject(standing).getSize(new THREE.Vector3()).y;
    const frame = new THREE.Group();
    frame.rotation.x = Math.PI / 2;
    frame.scale.setScalar(height > 0 ? heightMm / height : 1);
    frame.add(standing.clone(true));
    frame.updateMatrixWorld(true);
    return frame;
  }
}
