const ImageEditPlanner = require('../../llm-server/chat/bridge/tools/media/ImageEditPlanner');

class ImageEditNotes {
  static of(plan, finished) {
    const image = finished || {};
    return [
      ImageEditNotes._canvas(plan),
      plan.choice.editCapable ? null : `img2img on the generation model at strength ${plan.strength}: no edit-capable model is configured`,
      plan.region ? ImageEditNotes._clause(plan.region.summary(!!image.composited, { held: plan.choice.editCapable })) : null,
      plan.regionSteps ? `${plan.regionSteps} steps (a localized edit needs fewer than a whole-frame one)` : null,
      plan.outpaint ? ImageEditNotes._clause(plan.outpaint.summary(!!image.composited)) : null,
      image.kept ? ImageEditPlanner.keptNote(image.kept) : null,
      ...ImageEditNotes._references(plan),
      plan.regionFrameIgnored ? 'the requested frame was IGNORED: an edit confined to a mask keeps the source shape' : null,
      plan.frameIgnored ? `the "${plan.frame}" frame was IGNORED: the img2img fallback keeps the source shape` : null,
    ].filter(Boolean);
  }

  static _canvas({ canvas }) {
    return `rendered on a ${canvas.width}x${canvas.height} ${canvas.frame} canvas${canvas.scaled ? ', the source scaled into the model\'s working size' : ''}`;
  }

  static _references({ extraRefs, references, choice, refsIgnored }) {
    const n = extraRefs.length;
    return [
      n ? `used ${n} reference image${n === 1 ? '' : 's'} (${extraRefs.map((r, i) => `image ${i + 2} = ${r.id}${r.use ? ` ${r.use}` : ''}`).join(', ')})` : null,
      references.dropped ? `${references.dropped} extra reference${references.dropped === 1 ? '' : 's'} DROPPED, this edit model takes at most ${choice.maxReferences}` : null,
      refsIgnored ? 'references IGNORED: the img2img fallback only sees the source image' : null,
    ];
  }

  static _clause(text) {
    return String(text || '').replace(/^;\s*/, '');
  }
}

module.exports = ImageEditNotes;
