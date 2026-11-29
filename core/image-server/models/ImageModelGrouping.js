const ModelGrouping = require('../../llm-server/models/ModelGrouping');

class ImageModelGrouping {
  static FAMILIES = {
    'z-image': { family: 'Z-Image' },
    'qwen-image-edit': { family: 'Qwen-Image', line: 'Edit' },
    'qwen-image-2': { family: 'Qwen-Image 2.1', aliases: ['Qwen-Image-2.1', 'Qwen Image 2.1'] },
    'sd-1-5': { family: 'SD 1.5', aliases: ['Stable Diffusion 1.5', 'SD1.5'] },
    sdxl: { family: 'SDXL', aliases: ['Stable Diffusion XL'], words: ['sdxl'] },
    flux: { family: 'FLUX.1', aliases: ['FLUX1'] },
    'flux-kontext': { family: 'FLUX.1', line: 'Kontext', aliases: ['FLUX1'] },
    chroma: { family: 'Chroma1', aliases: ['Chroma'] },
    flux2: { family: 'FLUX.2', aliases: ['FLUX2'] },
    flux3: { family: 'FLUX.3', aliases: ['FLUX3'] },
    krea2: { family: 'Krea 2', aliases: ['Krea2', 'Krea-2'] },
    'moss-image': { family: 'MOSS-Image' },
    'minimax-h3-image': { family: 'MiniMax-H3', line: 'Image' },
    'minimax-h3': { family: 'MiniMax-H3', line: 'Video' },
    'rd-flow': { family: 'RD Flow' },
    'wan-video': { family: 'Wan' },
    'ltx-video': { family: 'LTX-Video' },
    anima: { family: 'Anima', words: ['anima'] },
  };

  static LINE_WORDS = {
    turbo: 'Turbo', edit: 'Edit', flash: 'Flash', hd: 'HD', schnell: 'Schnell', kontext: 'Kontext', klein: 'Klein',
    lightning: 'Lightning', t2v: 'T2V', i2v: 'I2V', ti2v: 'TI2V', flf2v: 'FLF2V', pony: 'Pony', illustrious: 'Illustrious',
    noobai: 'NoobAI',
  };

  static BASE_LINES = { pony: 'Pony', illustrious: 'Illustrious', noobai: 'NoobAI' };

  static NOISE = new Set(['image']);

  static INT8_BITS = 8;

  static of(model, { customName = null, withQuant = true } = {}) {
    const spec = ImageModelGrouping._spec(model);
    const name = ImageModelGrouping._name(model);
    const parts = ImageModelGrouping._parts(name, spec);
    const lineWord = ImageModelGrouping._lineWord(spec, parts, model);
    const custom = typeof customName === 'string' && customName.trim() ? customName.trim() : null;
    const quant = withQuant ? ImageModelGrouping.quantOf(model) : null;
    const own = ImageModelGrouping._wholeWhenBare(ImageModelGrouping._variant(parts, lineWord), name);
    const variant = custom || own || (withQuant ? '' : name);
    return {
      family: spec ? spec.family : null,
      line: [lineWord, parts.size].filter(Boolean).join(' '),
      sizeB: ModelGrouping.sizeBillions(parts.size),
      variant,
      quant,
      quantBits: ImageModelGrouping.quantBits(quant),
      label: ImageModelGrouping._label(custom || name, quant),
    };
  }

  static attach(models, overrides = {}, opts = {}) {
    for (const m of models || []) {
      if (!m) continue;
      const custom = overrides && Object.prototype.hasOwnProperty.call(overrides, m.id) ? overrides[m.id] : null;
      m.grouping = ImageModelGrouping.of(m, { ...opts, customName: custom });
    }
    return models;
  }

  static quantOf(model) {
    const file = ImageModelGrouping._diffusionFile(model);
    if (!file) return null;
    const stem = String(file).replace(/\\/g, '/').split('/').pop().replace(/\.[^.]+$/, '');
    const quant = ModelGrouping.quantOfStem(stem);
    if (quant) return quant;
    const tokens = stem.split(/[-._\s]+/);
    if (tokens.some((t) => /^int8$/i.test(t))) return 'INT8';
    const format = tokens.find((t) => ModelGrouping.FORMAT.test(t));
    return format ? format.toUpperCase() : null;
  }

  static quantBits(quant) {
    return quant === 'INT8' ? ImageModelGrouping.INT8_BITS : ModelGrouping.quantBits(quant);
  }

  static _spec(model) {
    const id = model && model.family ? String(model.family) : '';
    if (!id) return null;
    const known = ImageModelGrouping.FAMILIES[id];
    if (known) return known;
    const heading = id.split(/[-_\s]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
    return { family: heading };
  }

  static _name(model) {
    return String((model && (model.label || model.displayName || model.id)) || '').trim();
  }

  static _parts(name, spec) {
    const tokens = ImageModelGrouping._afterFamily(ImageModelGrouping._tokens(name), spec);
    const familyWords = new Set(((spec && spec.words) || []).map((w) => w.toLowerCase()));
    const out = { lineWords: [], size: '', words: [], note: [] };
    let inNote = false;
    tokens.forEach((token, index) => {
      const opens = token.text.startsWith('(');
      const closes = token.text.endsWith(')');
      if (opens) inNote = true;
      ImageModelGrouping._place({ ...token, index, text: token.text.replace(/^\(|\)$/g, '') }, inNote, familyWords, out);
      if (closes) inNote = false;
    });
    const words = ImageModelGrouping._join(out.words);
    const note = out.note.length && words ? ` (${ImageModelGrouping._join(out.note)})` : '';
    return { lineWords: out.lineWords, size: out.size, variant: words + note };
  }

  static _place(token, inNote, familyWords, out) {
    const word = token.text;
    if (!word) return;
    const lower = word.toLowerCase();
    if (ImageModelGrouping.LINE_WORDS[lower]) { out.lineWords.push(ImageModelGrouping.LINE_WORDS[lower]); return; }
    if (familyWords.has(lower) || ImageModelGrouping.NOISE.has(lower)) return;
    if (!inNote && !out.size && ModelGrouping.SIZE.test(word)) { out.size = word.toUpperCase(); return; }
    (inNote ? out.note : out.words).push(token);
  }

  static _join(tokens) {
    return tokens.map((t, i) => (i === 0 ? '' : (tokens[i - 1].index === t.index - 1 ? t.sep : ' ')) + t.text).join('');
  }

  static _tokens(name) {
    const out = [];
    const re = /([-\s]*)([^-\s]+)/g;
    let match;
    while ((match = re.exec(String(name || ''))) !== null) out.push({ text: match[2], sep: match[1] || ' ' });
    return out;
  }

  static _afterFamily(tokens, spec) {
    if (!spec) return tokens;
    const forms = [spec.family, ...(spec.aliases || [])]
      .map((f) => ImageModelGrouping._tokens(f).map((t) => t.text.toLowerCase()))
      .sort((a, b) => b.length - a.length);
    const lower = tokens.map((t) => t.text.toLowerCase());
    for (const form of forms) {
      if (form.length && form.every((t, i) => lower[i] === t)) return tokens.slice(form.length);
    }
    return tokens;
  }

  static _lineWord(spec, parts, model) {
    return (spec && spec.line) || parts.lineWords[0] || ImageModelGrouping._baseLine(model) || '';
  }

  static BARE_NAME_PART = /^(v?\d[\d.]*|dev|pro|base)(\s\(.*\))?$/i;

  static _wholeWhenBare(variant, name) {
    return ImageModelGrouping.BARE_NAME_PART.test(variant) ? name : variant;
  }

  static _variant(parts, lineWord) {
    const extra = parts.lineWords.filter((w, i) => w !== lineWord || parts.lineWords.indexOf(w) !== i);
    return [...extra, parts.variant].filter(Boolean).join(' ');
  }

  static _baseLine(model) {
    const base = model && model.manifest && model.manifest.civitai && model.manifest.civitai.baseModel;
    const style = model && model.manifest && model.manifest.promptStyle;
    const key = String(base || '').trim().toLowerCase();
    if (ImageModelGrouping.BASE_LINES[key]) return ImageModelGrouping.BASE_LINES[key];
    const fromStyle = String(style || '').toLowerCase().split('-').find((w) => ImageModelGrouping.BASE_LINES[w]);
    return fromStyle ? ImageModelGrouping.BASE_LINES[fromStyle] : null;
  }

  static _diffusionFile(model) {
    const d = model && model.files && model.files.diffusion;
    return d ? (d.path || d.file || null) : null;
  }

  static _label(name, quant) {
    return quant ? `${name} · ${quant}` : name;
  }
}

module.exports = ImageModelGrouping;
