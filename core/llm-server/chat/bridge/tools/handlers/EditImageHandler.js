const ArtifactId = require('../artifacts/ArtifactId');
const EditReferences = require('../media/EditReferences');
const EditRegion = require('../media/EditRegion');
const ImageEditPlanner = require('../media/ImageEditPlanner');
const MediaRenderOutcome = require('../media/MediaRenderOutcome');
const MediaProgressSink = require('../media/MediaProgressSink');
const MediaTitle = require('../media/MediaTitle');
const MediaRenderInfo = require('../media/MediaRenderInfo');
const BridgeGlobals = require('../../BridgeGlobals');
const ChatToolHandler = require('./ChatToolHandler');

class EditImageHandler extends ChatToolHandler {
  static NO_SERVER = 'Image server not initialised on this build.';
  static NO_ARTIFACT = 'edit_image requires "artifactId": pass the id of a previously generated image artifact.';

  names() {
    return ['edit_image'];
  }

  async execute(_name, params, ctx) {
    const router = BridgeGlobals.imageRouter();
    if (!router) return { success: false, error: EditImageHandler.NO_SERVER };
    const prompt = params && typeof params.prompt === 'string' ? params.prompt.trim() : '';
    if (!prompt) return { success: false, error: 'edit_image requires a non-empty "prompt".' };
    const artifactId = ArtifactId.from(params);
    if (!artifactId) return { success: false, error: EditImageHandler.NO_ARTIFACT };
    const src = ctx.deps.artifactStore.get(artifactId);
    const srcProblem = EditImageHandler._sourceProblem(artifactId, src);
    if (srcProblem) return { success: false, error: srcProblem };
    const plan = await EditImageHandler._plan({ router, params, prompt, artifactId, src, ctx });
    if (plan.error) return { success: false, error: plan.error };
    return EditImageHandler._render(router, plan, ctx);
  }

  static _sourceProblem(artifactId, src) {
    if (!src) return `edit_image: artifact "${artifactId}" not found.`;
    if ((src.type || '') !== 'image') return `edit_image: artifact "${artifactId}" is a ${src.type}, not an image.`;
    if (!src.content) return `edit_image: artifact "${artifactId}" has no image bytes.`;
    return null;
  }

  static async _plan({ router, params, prompt, artifactId, src, ctx }) {
    const picked = EditRegion.resolve({ params, artifactId, index: ctx.editRegions });
    if (picked.error) return { error: picked.error };
    const plan = await ImageEditPlanner.plan({
      router,
      prompt,
      source: src.content,
      params,
      picks: await ChatToolHandler.mediaModels(ctx),
      region: picked.region,
      references: (max) => EditReferences.resolve({ params, artifactStore: ctx.deps.artifactStore, sourceId: artifactId, max }),
    });
    if (plan.error) return plan;
    return { ...plan, artifactId, title: MediaTitle.from(params, prompt) };
  }

  static async _render(router, plan, ctx) {
    const sink = new MediaProgressSink({ tool: 'edit_image', hooks: ctx.hooks, isAborted: ctx.isAborted });
    let result;
    try {
      result = await router.generate(ImageEditPlanner.request(plan, sink.send));
    } catch (err) {
      return { success: false, error: `edit_image failed: ${err.message}` };
    }
    const failure = MediaRenderOutcome.failureOf(result, sink, ctx.isAborted, 'edit_image', MediaRenderOutcome.images('edit_image'));
    if (failure) return failure;
    const finished = ImageEditPlanner.finish(result.images[0], plan);
    const render = MediaRenderInfo.from({ tool: 'edit_image', prompt: plan.prompt, media: finished, result });
    return EditImageHandler._persist(finished, plan, ctx, render);
  }

  static _persist(img, plan, ctx, render = null) {
    let artifact;
    try {
      artifact = ctx.deps.artifactStore.createVersion({
        sourceId: plan.artifactId,
        conversationId: ctx.conversationId,
        messageId: ctx.assistantMessageId,
        title: plan.title,
        bytes: img.bytes,
        mime: img.mime || 'image/png',
      });
    } catch (err) {
      return { success: false, error: `Could not persist edited image: ${err.message}` };
    }
    ChatToolHandler.publish(ctx, MediaRenderInfo.attach(artifact, render));
    return { success: true, artifact, message: EditImageHandler._message(artifact, plan, !!img.composited, img.kept || null) };
  }

  static _message(artifact, plan, composited, kept = null) {
    const { choice, canvas, frame, extraRefs, references, strength, region, outpaint } = plan;
    const n = extraRefs.length;
    return `Edited image "${artifact.title}" saved as v${artifact.version} id ${artifact.id} (from ${plan.artifactId}, which is kept unchanged as the earlier version${choice.editCapable ? '' : `; strength ${strength}`}`
      + `, ${canvas.width}x${canvas.height} ${canvas.frame} frame${canvas.scaled ? ', source scaled into the model\'s working size' : ''}`
      + `${region ? region.summary(composited, { held: choice.editCapable }) : ''}`
      + `${plan.regionSteps ? `; ${plan.regionSteps} steps (a localized edit needs fewer than a whole-frame one)` : ''}`
      + `${outpaint ? outpaint.summary(composited) : ''}`
      + `${kept ? `; ${ImageEditPlanner.keptNote(kept)}` : ''}`
      + `${plan.regionFrameIgnored ? '; the requested frame was IGNORED because a region edit keeps the source shape' : ''}`
      + `${plan.frameIgnored ? `; "${frame}" frame IGNORED because no edit-capable model is configured, the img2img fallback keeps the source shape` : ''}`
      + `${n ? `; used ${n} reference image${n === 1 ? '' : 's'} (${extraRefs.map((r, i) => `image ${i + 2} = ${r.id}${r.use ? ` ${r.use}` : ''}`).join(', ')})` : ''}`
      + `${references.dropped ? `; ${references.dropped} extra reference${references.dropped === 1 ? '' : 's'} DROPPED, at most ${choice.maxReferences} are used` : ''}`
      + `${plan.refsIgnored ? '; references IGNORED because no edit-capable model is configured, the img2img fallback only sees the source image' : ''}`
      + ') is now displayed in the side panel. Briefly tell the user.';
  }
}

module.exports = EditImageHandler;
