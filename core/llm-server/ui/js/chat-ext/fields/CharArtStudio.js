import ImageGenerator from '../ImageGenerator.js';
import FileBase64 from '../FileBase64.js';
import QuickPrompt from '../QuickPrompt.js';
import CharArtPrompts from './CharArtPrompts.js';
import CharArtSections from './CharArtSections.js';

export default class CharArtStudio {
  static VARIATIONS_LABEL = 'Generate variations';
  static HINT_MS = 1800;

  constructor({ field, art, api, siblingModel, rootModel, ref, row }) {
    this._field = field;
    this._art = art;
    this._api = api;
    this._sibling = siblingModel;
    this._ref = ref;
    this._row = row;
    this._prompts = new CharArtPrompts(field, siblingModel, rootModel);
    this._sections = new CharArtSections({ art, field, siblingModel });
  }

  rowProps() {
    return {
      baseSrc: this._sections.hasBase() ? ImageGenerator.dataUri(this._art.base) : '',
      faceLabel: 'Generate face',
      variationsLabel: CharArtStudio.VARIATIONS_LABEL,
      sections: this._sections.rows(this._ref),
      error: '',
    };
  }

  async generateBase(row) {
    const subject = this._prompts.subject() || await QuickPrompt.open('Describe the character’s appearance');
    if (subject == null) return;
    row.error = '';
    row.faceBusy = true;
    row.faceLabel = 'Generating…';
    const prompt = this._prompts.compose(this._field.baseSuffix || '', { subjectText: subject });
    CharArtStudio._debug('[charart] face prompt:', prompt, '| model:', this._prompts.baseModelRef() || '(default)');
    const result = await ImageGenerator.generate(this._api, {
      prompt, modelRef: this._prompts.baseModelRef(),
      width: this._field.baseWidth || 512, height: this._field.baseHeight || 512,
    });
    row.faceBusy = false;
    this._applyBase(row, result);
  }

  async uploadBase(row, file) {
    if (!file) return;
    const read = await FileBase64.read(file);
    if (!read) return;
    this._art.base = read;
    row.baseSrc = ImageGenerator.dataUri(read);
  }

  async generateVariations(row) {
    if (!this._sections.hasBase()) {
      row.variationsLabel = 'Generate a face first';
      setTimeout(() => { row.variationsLabel = CharArtStudio.VARIATIONS_LABEL; }, CharArtStudio.HINT_MS);
      return;
    }
    row.variationsBusy = true;
    for (const derivative of this._sections.coreEmotions) {
      row.variationsLabel = 'Generating ' + (derivative.label || derivative.key) + '…';
      await this.generateDerivative(derivative.key);
    }
    row.variationsBusy = false;
    row.variationsLabel = 'Regenerate variations';
  }

  async generateDerivative(key) {
    const derivative = this._sections.derivative(key);
    const studio = this._row();
    if (!derivative || !studio) return;
    if (!this._sections.hasBase()) { studio.error = 'Generate a face first.'; return; }
    studio.error = '';
    const cell = this._cell(studio, key);
    if (cell) { cell.busy = true; cell.regenLabel = '…'; }
    const result = await ImageGenerator.generate(this._api, this._derivativeRequest(derivative));
    if (cell) { cell.busy = false; cell.regenLabel = 'Regen'; }
    if (result && result.b64) this._applyDerivative(studio, derivative, result);
    else this._failDerivative(studio, derivative, cell, result);
  }

  remove(key) {
    this._sections.remove(key);
    this._redraw();
  }

  async add(sectionKey) {
    const ask = CharArtSections.ADD[sectionKey];
    if (!ask) return;
    const answer = await QuickPrompt.open(ask.question);
    if (!answer) return;
    this._sections.add(sectionKey, answer);
    this._redraw();
  }

  _applyBase(row, result) {
    if (result && result.b64) {
      this._art.base = { b64: result.b64, mime: result.mime };
      row.baseSrc = ImageGenerator.dataUri(result);
      row.faceLabel = 'Regenerate face';
      return;
    }
    row.faceLabel = this._art.base ? 'Regenerate face' : 'Generate face';
    row.error = 'Face: ' + ((result && result.error) || 'generation failed');
  }

  _derivativeRequest(d) {
    const editModel = this._prompts.editModelRef();
    const prompt = this._prompts.compose(d.prompt, { context: d.context === true, subject: d.subject !== false });
    CharArtStudio._debug('[charart] variation prompt:', prompt, '| model:', (editModel || '(default edit slot)'), '| ref:', true);
    const ref = d.outfitRef && this._art.fullBody && this._art.fullBody.b64 ? this._art.fullBody.b64 : this._art.base.b64;
    return {
      prompt,
      modelRef: editModel || undefined,
      slot: 'edit',
      refImages: [ref],
      width: d.width || 512,
      height: d.height || 512,
      ...(d.steps != null ? { steps: d.steps } : {}),
      ...(d.sampler ? { sampler: d.sampler } : {}),
      ...(d.scheduler ? { scheduler: d.scheduler } : {}),
      ...(d.cfgScale != null ? { cfgScale: d.cfgScale } : {}),
      ...(d.strength != null ? { strength: d.strength } : {}),
      ...(d.snapNative != null ? { snapNative: d.snapNative } : {}),
    };
  }

  _applyDerivative(studio, d, result) {
    if (d.customEmotion || d.outfitRef) {
      d.item.b64 = result.b64;
      d.item.mime = result.mime || 'image/png';
      if (d.outfitRef) this._wearFirstOutfit(d.item);
    } else {
      this._art[d.key] = { b64: result.b64, mime: result.mime };
    }
    this._redraw(studio);
  }

  _wearFirstOutfit(item) {
    if (!this._sibling || this._sibling.currentOutfit) return;
    this._sibling.currentOutfit = item.id;
    this._sibling.currentOutfitDesc = item.desc || '';
  }

  _failDerivative(studio, d, cell, result) {
    const reason = (result && result.error) || '';
    if (cell) cell.errorTitle = reason || 'failed';
    studio.error = (d.label || d.key) + ': ' + (reason || 'generation failed');
  }

  _redraw(studio = this._row()) {
    if (studio) studio.sections = this._sections.rows(this._ref);
  }

  _cell(studio, key) {
    for (const section of studio.sections) {
      const cell = section.cells.find((candidate) => candidate.key === key);
      if (cell) return cell;
    }
    return null;
  }

  static _debug(...parts) {
    try { console.debug(...parts); } catch (_) {}
  }
}
