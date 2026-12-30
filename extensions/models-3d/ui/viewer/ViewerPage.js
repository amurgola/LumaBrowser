import ModelFacts from './ModelFacts.js';
import ModelLoaders from './ModelLoaders.js';
import ModelScene from './ModelScene.js';
import ModelStats from './ModelStats.js';
import StlExport from './StlExport.js';
import ViewerApi from './ViewerApi.js';
import ViewerPanel from './ViewerPanel.js';

export default class ViewerPage {
  static LOADING = 'Opening the model...';
  static NO_3D = '3D drawing (WebGL) is switched off or not available in this window, so the model cannot be shown here.';

  constructor({ location = window.location, api = new ViewerApi() } = {}) {
    const query = new URLSearchParams(location.search);
    this._modelId = query.get('model');
    this._embedded = query.get('embed') === '1';
    this._api = api;
    this._title = '3D model';
    this._panel = new ViewerPanel({
      embedded: this._embedded,
      accept: ModelLoaders.extensions().map((extension) => `.${extension}`).join(','),
      actions: {
        mode: (key) => this._scene.setMode(key),
        grid: (shown) => this._scene.setGrid(shown),
        resetView: () => this._scene.resetView(),
        downloadStl: (heightMm) => this._downloadStl(heightMm),
        openFile: (file) => this._openFile(file),
        openSaved: (id) => this._openSaved(id),
        removeSaved: (id) => this._removeSaved(id),
      },
    }).mount(document.getElementById('panel'));
    this._scene = ViewerPage._sceneOn(document.getElementById('scene'));
  }

  async start() {
    if (!this._scene) this._panel.say(ViewerPage.NO_3D);
    this._acceptDrops();
    if (this._modelId) await this._openSaved(this._modelId);
    if (!this._embedded) await this._listSaved();
  }

  async _openSaved(id) {
    await this._showing(async () => {
      const record = await this._api.record(id);
      const loaded = await ModelLoaders.parse(record.format, await this._api.file(id));
      this._modelId = id;
      this._show(loaded, {
        title: record.title, format: record.format, kind: record.kind, measurements: record.measurements,
        fileUrl: this._api.fileUrl(id), fileName: `${ViewerPage._fileStem(record.title)}.${record.format}`,
      });
    });
    if (!this._embedded) await this._listSaved();
  }

  async _openFile(file) {
    const format = ModelLoaders.formatOf(file.name);
    if (!format) { this._panel.say(`${file.name} is not a 3D file the viewer shows.`); return; }
    await this._showing(async () => {
      const loaded = await ModelLoaders.parse(format, await file.arrayBuffer());
      this._modelId = null;
      this._show(loaded, { title: file.name.replace(/\.[^.]+$/, ''), format, kind: 'file', measurements: null });
    });
  }

  _show(loaded, about) {
    const stats = ModelStats.of(loaded.object);
    this._scene.show(loaded.object, { zUp: loaded.zUp });
    this._title = about.title;
    document.title = about.title;
    this._panel.showModel({
      title: about.title,
      subtitle: ModelFacts.subtitle(about.format, about.kind),
      facts: ModelFacts.rows(stats, { millimetres: loaded.millimetres, measurements: about.measurements }),
      fileUrl: about.fileUrl || '',
      fileName: about.fileName || '',
      fileLabel: about.fileUrl ? `Download ${about.format.toUpperCase()}` : '',
      needsHeight: !loaded.millimetres,
    });
  }

  async _showing(work) {
    if (!this._scene) { this._panel.say(ViewerPage.NO_3D); return; }
    this._panel.say(ViewerPage.LOADING);
    try {
      await work();
    } catch (error) {
      this._panel.say(`The model could not be shown: ${error.message}`);
    }
  }

  async _listSaved() {
    try {
      const records = await this._api.list();
      this._panel.showSaved(records.map((record) => ({
        id: record.id, title: record.title, current: record.id === this._modelId,
        meta: `${record.format.toUpperCase()} · ${new Date(record.createdAt).toLocaleDateString()}`,
      })));
    } catch (_) {}
  }

  async _removeSaved(id) {
    try {
      await this._api.remove(id);
      if (id === this._modelId) this._forgetSaved();
    } catch (error) {
      this._panel.say(error.message);
    }
    await this._listSaved();
  }

  _forgetSaved() {
    this._modelId = null;
    this._panel.dropFile();
  }

  _downloadStl(heightMm) {
    const standing = this._scene.standingModel();
    if (!standing) return;
    ViewerPage._save(StlExport.toBlob(standing, heightMm), `${ViewerPage._fileStem(this._title)}.stl`);
  }

  _acceptDrops() {
    window.addEventListener('dragover', (event) => event.preventDefault());
    window.addEventListener('drop', (event) => {
      event.preventDefault();
      const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      if (file) this._openFile(file);
    });
  }

  static _sceneOn(canvas) {
    try {
      return new ModelScene(canvas);
    } catch (_) {
      return null;
    }
  }

  static _save(blob, fileName) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }

  static _fileStem(title) {
    return String(title || 'model').replace(/[^A-Za-z0-9 _-]+/g, ' ').trim().replace(/\s+/g, '-').slice(0, 60) || 'model';
  }
}

new ViewerPage().start();
