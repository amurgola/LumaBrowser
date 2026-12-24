import ByteFormatter from '../../format/ByteFormatter.js';
import Dialogs from '../../dialogs/Dialogs.js';
import ModelRowParts from '../../models/ModelRowParts.js';

export default class ModelDelete {
  static ACT = 'delete-model';

  static LISTED = 6;

  constructor(ctx) {
    this._ctx = ctx;
  }

  static actions(m, key) {
    if (!m || !Array.isArray(m.deletes) || !m.deletes.length) return [];
    return [ModelRowParts.action('delete', ModelDelete.ACT, 'Delete', { target: key, tone: 'ghost danger', title: 'Delete this model from disk' })];
  }

  static question(m, isDefault = false) {
    const files = m.deletes || [];
    const total = files.reduce((sum, file) => sum + (Number(file.sizeBytes) || 0), 0);
    const tuned = (m.profiles || []).length;
    const lines = [`This removes from disk${total ? ` (${ByteFormatter.bytes(total)})` : ''}:`]
      .concat(files.slice(0, ModelDelete.LISTED).map(ModelDelete._fileLine));
    if (files.length > ModelDelete.LISTED) lines.push(`  and ${files.length - ModelDelete.LISTED} more files`);
    if (tuned) lines.push('', `Its ${tuned === 1 ? 'tuned version is' : `${tuned} tuned versions are`} removed too.`);
    if (isDefault) lines.push('', 'It is your default model: it is stopped if it is running, and Chat defaults will need another one.');
    lines.push('', 'This cannot be undone.');
    return { title: `Delete ${m.displayName || m.name}?`, message: lines.join('\n') };
  }

  async run(key) {
    const api = this._ctx.api;
    const model = this._model(key);
    if (!model || !(api && api.deleteModel)) return;
    const { title, message } = ModelDelete.question(model, this._isDefault(model));
    if (!(await Dialogs.confirm(message, { title, okLabel: 'Delete', danger: true }))) return;
    const result = await api.deleteModel(key);
    if (!(result && result.success)) {
      await Dialogs.alert((result && result.error) || 'The model could not be deleted.');
      await this._ctx.cards.models.render();
      return;
    }
    await this._ctx.cards.models.showView(result);
  }

  _model(key) {
    const scan = this._ctx.library && this._ctx.library.scan;
    return ((scan && scan.models) || []).find((m) => (m.nameKey || m.name) === key) || null;
  }

  _isDefault(model) {
    const current = this._ctx.lastDefaults && this._ctx.lastDefaults.modelPath;
    return !!current && (model.weights || []).some((file) => file.path === current);
  }

  static _fileLine(file) {
    const size = file.sizeBytes ? ` · ${ByteFormatter.bytes(file.sizeBytes)}` : '';
    const part = file.part && file.part !== 'weights' ? ` (${file.part})` : '';
    return `  ${file.name}${size}${part}`;
  }
}
