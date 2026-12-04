const ImageDimensions = require('../../../../../shared/content/ImageDimensions');
const EditProfiles = require('../../../../../image-server/prompt/EditProfiles');
const EditDiffComposite = require('../../../../../image-server/region/EditDiffComposite');
const EditCanvas = require('./EditCanvas');
const EditModelChoice = require('./EditModelChoice');
const EditOutpaint = require('./EditOutpaint');
const EditRegion = require('./EditRegion');

class ImageEditPlanner {
  static DEFAULT_STRENGTH = 0.8;
  static REGION_EDIT_STRENGTH = 1.0;

  static async plan({ router, prompt, source, params = {}, picks = null, region = null, references = ImageEditPlanner.noReferences }) {
    const choice = await EditModelChoice.resolve(router, picks);
    const resolvedRefs = references(choice.maxReferences);
    if (resolvedRefs.error) return { error: resolvedRefs.error };
    const srcBuf = Buffer.from(source, 'base64');
    const srcDims = ImageDimensions.read(srcBuf);
    const prepared = region ? EditRegion.prepare({ region, srcBuf, srcDims }) : null;
    return ImageEditPlanner._layout({ router, prompt, source, params, choice, references: resolvedRefs, srcBuf, srcDims, region: prepared });
  }

  static noReferences() {
    return { refs: [], dropped: 0 };
  }

  static request(plan, send) {
    const { choice, canvas, refImages, region, outpaint } = plan;
    const size = { width: canvas.width, height: canvas.height };
    const editPrompt = ImageEditPlanner._editPrompt(plan);
    const masked = region || outpaint;
    const held = masked ? { initImage: masked.sourceBytes(), mask: masked.inpaintMask(), strength: ImageEditPlanner.REGION_EDIT_STRENGTH } : {};
    const steps = plan.regionSteps ? { steps: plan.regionSteps } : {};
    if (choice.remoteEdit) return { prompt: editPrompt, refImages, ...held, ...steps, ...size, slot: 'edit', send };
    if (choice.editModelId) return { prompt: editPrompt, modelRef: choice.editModelId, refImages, ...held, ...steps, ...size, slot: 'edit', send };
    const onPick = choice.generatePick ? { modelRef: choice.generatePick } : {};
    if (choice.unifiedGenEdit) return { prompt: editPrompt, ...onPick, refImages, ...held, ...steps, ...size, slot: 'generate', send };
    const mask = region ? { mask: region.inpaintMask() } : {};
    const initImage = region ? region.sourceBytes() : plan.srcBuf;
    return { prompt: plan.prompt, ...onPick, initImage, strength: plan.strength, ...mask, ...size, slot: 'generate', send };
  }

  static finish(image, plan) {
    if (plan.region) return plan.region.finish(image);
    if (plan.outpaint) return plan.outpaint.finish(image);
    if (!plan.keepUnchanged || !image || !image.bytes) return image;
    const out = EditDiffComposite.apply({ sourceBytes: plan.srcBuf, outputBytes: image.bytes });
    if (!out) return image;
    return { ...image, bytes: out.bytes, mime: out.mime, width: out.width, height: out.height, kept: { share: out.share, global: out.global } };
  }

  static keptNote(kept) {
    const share = Math.max(1, Math.round(kept.share * 100));
    if (kept.global) return `a whole-picture change (about ${share}% of the pixels), so the full render is kept`;
    return `about ${share}% of the picture changed and the rest is restored from the source (a deliberate subtle change to the whole picture needs keepUnchanged: false)`;
  }

  static modeOf(choice) {
    if (choice.remoteEdit) return 'remote-editor';
    if (choice.editModelId) return 'edit-model';
    return choice.unifiedGenEdit ? 'unified' : 'img2img';
  }

  static async _layout({ router, prompt, source, params, choice, references, srcBuf, srcDims, region }) {
    const wantedFrame = EditCanvas.requestedFrame(params);
    const frame = region ? EditCanvas.DEFAULT_FRAME : wantedFrame;
    const canvas = await EditCanvas.resolve({ frame, srcDims: region ? region.canvasDims : srcDims, choice, imageRouter: router, fill: !!(region && region.cropped) });
    const outpaint = !region && choice.editCapable && frame !== EditCanvas.DEFAULT_FRAME
      ? EditOutpaint.prepare({ frame, canvas, srcBuf, anchor: params && params.anchor })
      : null;
    const extraRefs = choice.editCapable ? references.refs : [];
    const picture = region ? region.sourceBase64() : (outpaint ? outpaint.sourceBase64() : source);
    return {
      choice, references, canvas, frame, extraRefs, srcBuf, region, outpaint,
      prompt,
      strength: ImageEditPlanner._strength(params),
      frameIgnored: !choice.editCapable && frame !== EditCanvas.DEFAULT_FRAME,
      regionFrameIgnored: !!region && wantedFrame !== EditCanvas.DEFAULT_FRAME,
      refsIgnored: !choice.editCapable && references.refs.length > 0,
      keepUnchanged: !region && !outpaint && choice.editCapable && !(params && params.keepUnchanged === false),
      regionSteps: region ? choice.regionSteps : null,
      refImages: [picture, ...extraRefs.map((r) => r.content)],
    };
  }

  static _editPrompt({ extraRefs, choice, prompt, region, outpaint }) {
    const profile = choice.profile;
    const named = extraRefs.length ? `${EditProfiles.referencePreamble(extraRefs, profile ? profile.refTag : 'word')} ${prompt}` : prompt;
    if (region) return `${named} ${region.promptHint()}`;
    if (outpaint) return `${named} ${outpaint.promptHint()}`;
    return named;
  }

  static _strength(params) {
    const requested = params && Number(params.strength);
    return (Number.isFinite(requested) && requested >= 0 && requested <= 1) ? requested : ImageEditPlanner.DEFAULT_STRENGTH;
  }
}

module.exports = ImageEditPlanner;
