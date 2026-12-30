import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export default class ModelScene {
  static SHADED = 'shaded';
  static FIELD_OF_VIEW = 40;
  static VIEW_DIRECTION = [1, 0.7, 1.25];
  static FIT_MARGIN = 1.25;
  static GRID_CELLS = 20;
  static GRID_COLORS = [0x7d828f, 0x4a4e59];
  static MAX_PIXEL_RATIO = 2;

  constructor(canvas) {
    this._canvas = canvas;
    this._renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this._renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ModelScene.MAX_PIXEL_RATIO));
    this._scene = new THREE.Scene();
    this._camera = new THREE.PerspectiveCamera(ModelScene.FIELD_OF_VIEW, 1, 0.01, 1000);
    this._controls = new OrbitControls(this._camera, canvas);
    this._controls.addEventListener('change', () => this.draw());
    this._pivot = null;
    this._grid = null;
    this._gridShown = true;
    this._mode = ModelScene.SHADED;
    this._overrides = ModelScene._overrideMaterials();
    this._light();
    new ResizeObserver(() => this._resize()).observe(canvas.parentElement);
    this._resize();
  }

  show(object, { zUp = false } = {}) {
    this._clear();
    this._mode = ModelScene.SHADED;
    this._pivot = ModelScene._standing(object, zUp);
    this._scene.add(this._pivot);
    this._rememberMaterials();
    this._applyMode();
    this._layGrid();
    this.resetView();
  }

  setMode(mode) {
    this._mode = mode;
    this._applyMode();
    this.draw();
  }

  setGrid(shown) {
    this._gridShown = !!shown;
    if (this._grid) this._grid.visible = this._gridShown;
    this.draw();
  }

  resetView() {
    const sphere = this._bounds().getBoundingSphere(new THREE.Sphere());
    const radius = Math.max(sphere.radius, 1e-6);
    const distance = (radius * ModelScene.FIT_MARGIN) / Math.sin(THREE.MathUtils.degToRad(ModelScene.FIELD_OF_VIEW / 2));
    const direction = new THREE.Vector3(...ModelScene.VIEW_DIRECTION).normalize();
    this._camera.position.copy(sphere.center).addScaledVector(direction, distance);
    this._camera.near = distance / 100;
    this._camera.far = distance * 100;
    this._camera.updateProjectionMatrix();
    this._controls.target.copy(sphere.center);
    this._controls.update();
    this.draw();
  }

  standingModel() {
    return this._pivot;
  }

  draw() {
    this._renderer.render(this._scene, this._camera);
  }

  _light() {
    const room = new THREE.PMREMGenerator(this._renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    this._scene.environment = room;
    this._scene.environmentIntensity = 0.7;
    this._renderer.toneMapping = THREE.NeutralToneMapping;
    const key = new THREE.DirectionalLight(0xffffff, 0.9);
    key.position.set(2, 4, 3);
    this._scene.add(key);
  }

  _resize() {
    const host = this._canvas.parentElement;
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    this._renderer.setSize(width, height, false);
    this._camera.aspect = width / height;
    this._camera.updateProjectionMatrix();
    this.draw();
  }

  static _standing(object, zUp) {
    const pivot = new THREE.Group();
    if (zUp) pivot.rotation.x = -Math.PI / 2;
    pivot.add(object);
    pivot.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(pivot);
    if (!box.isEmpty()) {
      const center = box.getCenter(new THREE.Vector3());
      pivot.position.set(-center.x, -box.min.y, -center.z);
      pivot.updateMatrixWorld(true);
    }
    return pivot;
  }

  _bounds() {
    const box = this._pivot ? new THREE.Box3().setFromObject(this._pivot) : new THREE.Box3();
    return box.isEmpty() ? new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 1, 1)) : box;
  }

  _layGrid() {
    if (this._grid) { this._scene.remove(this._grid); this._grid.geometry.dispose(); this._grid.material.dispose(); }
    const size = this._bounds().getSize(new THREE.Vector3());
    const span = Math.max(size.x, size.z, size.y * 0.5, 1e-6) * 2.4;
    this._grid = new THREE.GridHelper(span, ModelScene.GRID_CELLS, ...ModelScene.GRID_COLORS);
    this._grid.material.transparent = true;
    this._grid.material.opacity = 0.55;
    this._grid.visible = this._gridShown;
    this._scene.add(this._grid);
  }

  _rememberMaterials() {
    this._pivot.traverse((node) => { if (node.isMesh) node.userData.ownMaterial = node.material; });
  }

  _applyMode() {
    if (!this._pivot) return;
    const override = this._overrides[this._mode] || null;
    this._pivot.traverse((node) => { if (node.isMesh) node.material = override || node.userData.ownMaterial; });
  }

  static _overrideMaterials() {
    return {
      clay: new THREE.MeshStandardMaterial({ color: 0x9aa0ad, metalness: 0.05, roughness: 0.7 }),
      wireframe: new THREE.MeshBasicMaterial({ color: 0x8fa8ff, wireframe: true }),
      normals: new THREE.MeshNormalMaterial(),
    };
  }

  _clear() {
    if (!this._pivot) return;
    this._scene.remove(this._pivot);
    this._pivot.traverse((node) => ModelScene._dispose(node));
    this._pivot = null;
  }

  static _dispose(node) {
    if (node.geometry) node.geometry.dispose();
    const own = node.userData && node.userData.ownMaterial;
    for (const material of [].concat(own || node.material || [])) {
      for (const value of Object.values(material)) if (value && value.isTexture) value.dispose();
      material.dispose();
    }
  }
}
