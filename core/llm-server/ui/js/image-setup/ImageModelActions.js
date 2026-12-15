import Dialogs from '../dialogs/Dialogs.js';
import ImageTunePanel from './ImageTunePanel.js';
import QuantPicker from './QuantPicker.js';

export default class ImageModelActions {
  constructor(panel) {
    this._panel = panel;
  }

  async handle(row, act, _event, action) {
    const id = (action && action.target) || (row && row.key);
    if (!id && act !== 'dl-cancel') return;
    if (act === 'dl' || act === 'dl-nc') await this._download(act, id, row, action);
    else if (act === 'dl-cancel') await this._cancelDownload();
    else if (act === 'pin') await this._pin(id, action);
    else if (act === 'move') await this._move(id, action);
    else if (act === 'tune') await this._tune(id);
    else if (act === 'loras') this._panel.loraModal.open(id);
    else if (act === 'update-file') await this._updateFile(id, action);
    else if (act === 'uninstall') await this._uninstall(id, action);
    else if (act === 'int8-build') await this._buildInt8(id, action);
    else if (act === 'int8-cancel') await this._cancelInt8(id, action);
    else if (act === 'int8-remove') await this._removeInt8(id, action);
    else if (act === 'civitai-page') await this._panel.openInTab(action && action.href);
  }

  async openDialog(id, dialog) {
    if (dialog === 'tune') await this._tune(id);
    else if (dialog === 'loras') this._panel.loraModal.open(id);
  }

  async _download(act, id, row, action) {
    const store = this._panel.store;
    const quant = QuantPicker.selected(row);
    if (act === 'dl-nc') {
      const note = (action && action.note) || 'This model has a restrictive license.';
      if (!(await Dialogs.confirm(`${note}\n\nDo you agree to abide by the model's license and want to download it now?`))) return;
    }
    store.downloadError = null;
    ImageModelActions._busy(action, 'Starting…');
    try {
      const result = await this._panel.api().downloadModel({ id, quant });
      if (result && result.success === false && !result.canceled) { store.downloadError = result.error || 'Download failed to start.'; this._panel.modelsCard.paint(); }
    } catch (err) {
      store.downloadError = (err && err.message) || 'Download request failed.';
      this._panel.modelsCard.paint();
    }
  }

  async _cancelDownload() {
    try { await this._panel.api().cancelModelDownload(); } catch (_) {}
  }

  async _pin(id, action) {
    const kind = action && action.pinKind;
    const patch = kind === 'edit' ? { editModelId: id } : (kind === 'video' ? { videoModelId: id } : { modelId: id });
    try {
      await this._panel.api().setDefaults(patch);
    } finally {
      await this._panel.reload('defaults');
      await this._panel.reload('server');
      this._repaintBoth();
    }
  }

  async _tune(id) {
    const api = this._panel.api();
    if (!ImageTunePanel.available(api)) return;
    await new ImageTunePanel({ imageApi: api, root: document.body }).open(id);
  }

  async _move(id, action) {
    ImageModelActions._busy(action);
    try {
      const result = await this._panel.api().setModelKind(id, action && action.to);
      if (result && result.success === false) this._panel.store.downloadError = result.error || 'Move failed.';
    } finally {
      await this._panel.refreshModels();
      await this._panel.reload('defaults');
      this._repaintBoth();
    }
  }

  async _updateFile(id, action) {
    const role = action && action.role;
    if (!role) return;
    ImageModelActions._busy(action, 'Updating…');
    const store = this._panel.store;
    store.downloadError = null;
    try {
      const result = await this._panel.api().updateModelFile({ id, role });
      if (result && result.success === false && !result.canceled) store.downloadError = result.error || 'Update failed.';
    } catch (err) {
      store.downloadError = err.message || 'Update failed.';
    } finally {
      await this._panel.refreshModels();
      await this._panel.reload('server');
      this._panel.modelsCard.paint();
    }
  }

  async _buildInt8(id, action) {
    ImageModelActions._busy(action);
    this._panel.store.downloadError = null;
    try {
      const result = await this._panel.api().buildInt8Weights({ id });
      if (result && result.success === false && !result.canceled) this._panel.store.downloadError = result.error || 'Could not build faster weights.';
    } catch (err) {
      this._panel.store.downloadError = (err && err.message) || 'Could not build faster weights.';
    } finally {
      await this._refreshAfterInt8();
    }
  }

  async _cancelInt8(id, action) {
    ImageModelActions._busy(action, 'Stopping…');
    try { await this._panel.api().cancelInt8Weights(id); } catch (_) {}
  }

  async _removeInt8(id, action) {
    ImageModelActions._busy(action);
    try {
      const result = await this._panel.api().removeInt8Weights(id);
      if (result && result.success === false) this._panel.store.downloadError = result.error || 'Could not remove faster weights.';
    } finally {
      await this._refreshAfterInt8();
    }
  }

  async _refreshAfterInt8() {
    await this._panel.refreshModels();
    await this._panel.reload('server');
    this._panel.modelsCard.paint();
  }

  async _uninstall(id, action) {
    const model = this._panel.store.findModel(id);
    const label = (model && (model.label || model.id)) || id;
    if (!(await Dialogs.confirm(`Remove ${label}? This deletes the model directory from disk.`))) return;
    ImageModelActions._busy(action, 'Removing…');
    try {
      const result = await this._panel.api().removeInstalledModel(id);
      if (result && result.success === false) this._panel.store.downloadError = result.error || 'Remove failed.';
    } finally {
      await this._panel.refreshModels();
      await this._panel.reload('defaults');
      await this._panel.reload('server');
      this._repaintBoth();
    }
  }

  static _busy(action, label) {
    if (!action) return;
    action.disabled = true;
    if (label) action.label = label;
  }

  _repaintBoth() {
    this._panel.defaultsCard.paint();
    this._panel.modelsCard.paint();
  }
}
