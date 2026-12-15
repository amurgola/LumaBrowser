import SchemaField from './SchemaField.js';
import ImageGenerator from '../ImageGenerator.js';
import FileBase64 from '../FileBase64.js';
import QuickPrompt from '../QuickPrompt.js';

export default class ImageField extends SchemaField {
  static get types() {
    return ['image'];
  }

  field({ field, model }) {
    const current = model[field.key];
    return { src: current && current.b64 ? ImageGenerator.dataUri(current) : '', canGenerate: field.generate !== false };
  }

  async fieldUpload(row, { field, model }, event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const read = await FileBase64.read(file);
    if (!read) return;
    model[field.key] = read;
    row.src = ImageGenerator.dataUri(read);
  }

  async fieldGenerate(row, { field, model, api, siblingModel, rootModel }) {
    const subject = await ImageField._subject(field, siblingModel);
    if (subject == null) return;
    row.busy = true;
    row.generateLabel = 'Generating…';
    const result = await ImageGenerator.generate(api, ImageField._request(field, rootModel, subject));
    row.busy = false;
    if (result && result.b64) {
      model[field.key] = { b64: result.b64, mime: result.mime };
      row.src = ImageGenerator.dataUri(result);
      row.generateLabel = 'Regenerate';
      return;
    }
    const reason = (result && result.error) || '';
    row.generateLabel = 'Generate';
    row.generateTitle = reason || 'Generation failed';
    row.error = reason || 'Generation failed.';
  }

  static async _subject(field, siblingModel) {
    if (field.genFromKey && siblingModel && siblingModel[field.genFromKey]) return String(siblingModel[field.genFromKey]);
    return QuickPrompt.open('Describe the image to generate');
  }

  static _request(field, rootModel, subject) {
    const fromRoot = (key) => (key && rootModel && rootModel[key] ? String(rootModel[key]) : '');
    const prompt = [field.promptPrefix || '', fromRoot(field.styleFromKey), subject]
      .map((p) => String(p || '').trim()).filter(Boolean).join(', ');
    return {
      prompt,
      modelRef: fromRoot(field.modelFromKey) || undefined,
      width: field.width || 512,
      height: field.height || 512,
      steps: field.steps || 24,
    };
  }
}
