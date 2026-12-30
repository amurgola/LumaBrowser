import * as THREE from 'three';

export default class ModelLoaders {
  static FORMATS = {
    glb: { read: 'gltf', zUp: false, millimetres: false },
    gltf: { read: 'gltf', zUp: false, millimetres: false },
    stl: { read: 'stl', zUp: true, millimetres: true },
    '3mf': { read: 'threeMf', zUp: true, millimetres: true },
    obj: { read: 'obj', zUp: false, millimetres: false },
    ply: { read: 'ply', zUp: false, millimetres: false },
    '3ds': { read: 'tds', zUp: true, millimetres: false },
  };

  static PLAIN_COLOR = 0x9aa0ad;

  static formatOf(name) {
    const extension = String(name || '').toLowerCase().split('.').pop();
    return Object.prototype.hasOwnProperty.call(ModelLoaders.FORMATS, extension) ? extension : null;
  }

  static extensions() {
    return Object.keys(ModelLoaders.FORMATS);
  }

  static async parse(format, bytes) {
    const entry = ModelLoaders.FORMATS[format];
    if (!entry) throw new Error(`The viewer does not read .${format} files.`);
    const object = await ModelLoaders[`_${entry.read}`](bytes);
    return { object, zUp: entry.zUp, millimetres: entry.millimetres };
  }

  static async _gltf(bytes) {
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/libs/meshopt_decoder.module.js'),
    ]);
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    return (await loader.parseAsync(bytes, '')).scene;
  }

  static async _stl(bytes) {
    const { STLLoader } = await import('three/addons/loaders/STLLoader.js');
    return ModelLoaders._plainMesh(new STLLoader().parse(bytes));
  }

  static async _threeMf(bytes) {
    const { ThreeMFLoader } = await import('three/addons/loaders/3MFLoader.js');
    return new ThreeMFLoader().parse(bytes);
  }

  static async _obj(bytes) {
    const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js');
    return new OBJLoader().parse(new TextDecoder().decode(bytes));
  }

  static async _ply(bytes) {
    const { PLYLoader } = await import('three/addons/loaders/PLYLoader.js');
    const geometry = new PLYLoader().parse(bytes);
    if (geometry.index) return ModelLoaders._plainMesh(geometry);
    const colored = !!geometry.getAttribute('color');
    return new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.01, vertexColors: colored, color: colored ? 0xffffff : ModelLoaders.PLAIN_COLOR }));
  }

  static async _tds(bytes) {
    const { TDSLoader } = await import('three/addons/loaders/TDSLoader.js');
    return new TDSLoader().parse(bytes, '');
  }

  static _plainMesh(geometry) {
    if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();
    const colored = !!geometry.getAttribute('color');
    const material = new THREE.MeshStandardMaterial({
      color: colored ? 0xffffff : ModelLoaders.PLAIN_COLOR, vertexColors: colored, metalness: 0.05, roughness: 0.65,
    });
    return new THREE.Mesh(geometry, material);
  }
}
