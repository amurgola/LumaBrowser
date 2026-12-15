import ByteFormatter from '../format/ByteFormatter.js';
import ModelRowParts from '../models/ModelRowParts.js';
import ProgressPercent from './ProgressPercent.js';

export default class DownloadDetail {
  static blocks(dl) {
    const pct = ProgressPercent.of(dl.received, dl.total);
    const filesLine = dl.totalFiles
      ? `File ${(dl.index || 0) + 1} of ${dl.totalFiles}${dl.role ? ' · ' + dl.role : ''}`
      : (dl.role || '');
    const bytes = pct == null
      ? 'starting…'
      : pct + '% · ' + ByteFormatter.bytes(dl.received) + (dl.total ? ' of ' + ByteFormatter.bytes(dl.total) : '');
    const recipe = DownloadDetail.recipeLine(dl.recipe);
    const parts = [
      ModelRowParts.text('files', filesLine),
      ModelRowParts.bar('bar', pct == null ? 30 : pct),
      ModelRowParts.text('bytes', bytes, 'fit-note'),
    ].concat(recipe ? [ModelRowParts.text('recipe', recipe, 'fit-note img-dl-recipe')] : []);
    return [{ key: 'download', kind: 'fit', parts }];
  }

  static recipeLine(recipe) {
    if (!recipe || !recipe.stage) return '';
    if (recipe.stage === 'reading') return 'Reading the CivitAI page and sample images for recommended settings…';
    if (recipe.stage === 'failed') return 'Could not read CivitAI recommendations; using the base settings.';
    const sources = recipe.sources || {};
    const keys = Object.keys(sources);
    if (keys.length === 0) return 'No creator recommendations found; using the base settings.';
    const from = (name) => keys.filter((k) => sources[k] === name);
    const parts = [];
    if (from('description').length) parts.push(`${from('description').join(', ')} from the model page`);
    if (from('images').length) parts.push(`${from('images').join(', ')} from ${recipe.imageSamples || 'the'} sample images`);
    const warn = Array.isArray(recipe.warnings) && recipe.warnings.length ? ` ${recipe.warnings[0]}` : '';
    return `Settings: ${parts.join('; ')}.${warn}`;
  }
}
