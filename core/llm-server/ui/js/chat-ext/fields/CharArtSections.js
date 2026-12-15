import CharArtPrompts from './CharArtPrompts.js';
import ImageGenerator from '../ImageGenerator.js';

export default class CharArtSections {
  static FULL_BODY = 'fullBody';

  static ADD = {
    emotions: { label: 'Add emotion', question: 'Emotion name (e.g. nervous, surprised, embarrassed)' },
    outfits: { label: 'Add outfit', question: 'Describe the outfit' },
  };

  constructor({ art, field, siblingModel }) {
    const all = Array.isArray(field.derivatives) ? field.derivatives : [];
    this.coreEmotions = all.filter((d) => d.key !== CharArtSections.FULL_BODY);
    this._fullBody = all.find((d) => d.key === CharArtSections.FULL_BODY);
    this._art = art;
    this._sibling = siblingModel;
  }

  rows(ref) {
    return [this._emotionsRow(ref), this._bodyRow(ref), this._outfitsRow(ref)];
  }

  derivative(key) {
    return this._all().find((d) => d.key === key) || null;
  }

  add(sectionKey, answer) {
    const text = String(answer).trim();
    if (sectionKey === 'emotions') {
      this._extraEmotions().push({ id: 'emotion_' + Date.now().toString(36), name: text, b64: null, mime: 'image/png' });
    } else if (sectionKey === 'outfits') {
      this._outfits().push({ id: 'outfit_' + Date.now().toString(36), name: text.split(',')[0].slice(0, 28) || 'Outfit', desc: text, b64: null, mime: 'image/png' });
    }
  }

  remove(key) {
    const emotions = this._extraEmotions();
    const outfits = this._outfits();
    const emotion = emotions.findIndex((item, index) => CharArtSections._emotionDerivative(item, index).key === key);
    if (emotion >= 0) { emotions.splice(emotion, 1); return; }
    const outfit = outfits.findIndex((item, index) => CharArtSections._outfitDerivative(item, index).key === key);
    if (outfit >= 0) outfits.splice(outfit, 1);
  }

  hasBase() {
    return !!(this._art.base && this._art.base.b64);
  }

  _emotionsRow(ref) {
    const cells = this.coreEmotions.map((d) => this._cell(d, ref, false))
      .concat(this._extraEmotions().map((item, index) => this._cell(CharArtSections._emotionDerivative(item, index), ref, true)));
    return CharArtSections._section(ref, 'emotions', 'Emotions', !this.hasBase(),
      'Generate or upload the main portrait before creating emotion variants.', cells, CharArtSections.ADD.emotions.label);
  }

  _bodyRow(ref) {
    const cells = this._fullBody ? [this._cell(this._fullBody, ref, false)] : [];
    return CharArtSections._section(ref, 'body', 'Full Body', !this._hasCoreEmotions(),
      'Generate the initial emotion set before creating the full-body reference.', cells, '');
  }

  _outfitsRow(ref) {
    const cells = this._outfits().map((item, index) => this._cell(CharArtSections._outfitDerivative(item, index), ref, true));
    return CharArtSections._section(ref, 'outfits', 'Outfits', !this._hasFullBody(),
      'Generate the full-body reference before adding outfit variants.', cells, CharArtSections.ADD.outfits.label);
  }

  static _section(ref, key, title, locked, lockText, cells, addLabel) {
    return { key, ref, title, locked, lockText, hasGrid: cells.length > 0 || addLabel !== '', cells, addLabel };
  }

  _cell(d, ref, deletable) {
    const data = d.customEmotion || d.outfitRef ? d.item : this._art[d.key];
    const label = d.label || d.key;
    return {
      key: d.key, ref, src: data && data.b64 ? ImageGenerator.dataUri(data) : '',
      tall: d.key === CharArtSections.FULL_BODY || !!d.outfitRef, caption: label,
      regenLabel: 'Regen', regenTitle: 'Regenerate ' + label, busy: false, deletable, errorTitle: '',
    };
  }

  _all() {
    return this.coreEmotions.concat(this._fullBody ? [this._fullBody] : [])
      .concat(this._extraEmotions().map((item, index) => CharArtSections._emotionDerivative(item, index)))
      .concat(this._outfits().map((item, index) => CharArtSections._outfitDerivative(item, index)));
  }

  _hasCoreEmotions() {
    return this.coreEmotions.length > 0 && this.coreEmotions.every((d) => this._art[d.key] && this._art[d.key].b64);
  }

  _hasFullBody() {
    return !!(this._art.fullBody && this._art.fullBody.b64);
  }

  _extraEmotions() {
    this._art.extraEmotions = Array.isArray(this._art.extraEmotions) ? this._art.extraEmotions : [];
    return this._art.extraEmotions;
  }

  _outfits() {
    if (!this._sibling) return [];
    this._sibling.outfits = Array.isArray(this._sibling.outfits) ? this._sibling.outfits : [];
    return this._sibling.outfits;
  }

  static _emotionDerivative(item, idx) {
    return {
      key: item.id || item.name || ('emotion_' + idx),
      label: item.name || 'Emotion',
      prompt: item.prompt || CharArtPrompts.customEmotion(item.name),
      width: 512, height: 512, subject: false, customEmotion: true, item,
    };
  }

  static _outfitDerivative(item, idx) {
    return {
      key: item.id || ('outfit_' + idx),
      label: item.name || item.desc || 'Outfit',
      prompt: CharArtPrompts.outfit(item),
      width: 768, height: 1152, snapNative: false, outfitRef: true, item,
    };
  }
}
