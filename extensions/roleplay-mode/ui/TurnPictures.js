import ScenePrompts from './ScenePrompts.js';
import StoryStore from './StoryStore.js';
import TurnExtrasView from './TurnExtrasView.js';
import RoleplayData from './RoleplayData.js';

export default class TurnPictures {
  static PAINT_SIZE = { width: 768, height: 1024 };

  constructor() {
    this.latestReply = null;
    this.busyLabel = null;
  }

  async paint(ctx, onBusy) {
    if (this.busyLabel) return;
    const generate = window.LumaChatExt && window.LumaChatExt.generateImage;
    if (!generate || !this.latestReply || !this.latestReply.id) return;
    const reply = this.latestReply;
    const data = (ctx.meta && ctx.meta.data) || {};
    const turnEl = TurnPictures.turnOf(ctx, reply.id);
    const extras = TurnPictures._extrasOf(turnEl);
    const content = (turnEl && turnEl._rpContent) || reply.content || '';
    const setBusy = (label) => { this.busyLabel = label; if (onBusy) onBusy(label); };
    const prompt = ScenePrompts.paintedPrompt(data, content);
    const scene = RoleplayData.currentScene(data);
    const sceneId = (data.currentState && data.currentState.sceneId) || data.activeSceneId || null;
    const sceneBg = (scene && scene.bg && scene.bg.b64) || null;
    setBusy('Painting…');
    if (extras) extras.showLoading('Painting the moment…');
    try {
      const plate = await generate(ctx.api, Object.assign({
        modelRef: data.baseModel || undefined, prompt, initImage: sceneBg || undefined, strength: sceneBg ? 0.72 : undefined,
      }, TurnPictures.PAINT_SIZE));
      if (!(plate && plate.b64)) {
        if (extras) extras.clearLoading();
      } else {
        const image = await this._refine(ctx, generate, data, content, plate, extras, setBusy);
        if (extras) extras.showImage(image);
        await TurnPictures._store(ctx, reply.id, image, { prompt, modelRef: data.baseModel || null, slot: null, painted: true, sceneId, ...TurnPictures.PAINT_SIZE });
      }
    } catch (_) {
      if (extras) extras.clearLoading();
    }
    setBusy(null);
  }

  async redraw(ctx, message, turnEl) {
    if (StoryStore.held(ctx)) return;
    const generate = window.LumaChatExt && window.LumaChatExt.generateImage;
    const extras = TurnPictures._extrasOf(turnEl);
    if (!generate || !extras) return;
    const data = (ctx.meta && ctx.meta.data) || {};
    const content = turnEl._rpContent || (message && message.content) || '';
    const recipe = ((message.id && data.images && data.images[message.id]) || {}).gen || {};
    const refs = ScenePrompts.reactionRefs(data, content, message && message.id);
    extras.showLoading(null);
    try {
      const image = await generate(ctx.api, {
        modelRef: recipe.modelRef || data.editModel || undefined,
        prompt: recipe.prompt || ScenePrompts.fallbackPrompt(data, content),
        refImages: refs.length ? refs : undefined,
        width: recipe.width || 768,
        height: recipe.height || 1024,
      });
      if (!(image && image.b64)) { extras.clearLoading(); return; }
      extras.showImage(image);
      await TurnPictures._store(ctx, message.id, image, null, recipe.sceneId);
    } catch (_) { extras.clearLoading(); }
  }

  static turnOf(ctx, messageId) {
    if (ctx && typeof ctx.turnElForMessage === 'function') return ctx.turnElForMessage(messageId);
    const id = window.CSS && CSS.escape ? CSS.escape(messageId) : String(messageId).replace(/["\\]/g, '');
    return document.querySelector('.cm-turn[data-msg-id="' + id + '"]');
  }

  async _refine(ctx, generate, data, content, plate, extras, setBusy) {
    const bodyRefs = ScenePrompts.presentBodyRefs(data, content);
    if (!bodyRefs.length) return plate;
    setBusy('Matching faces…');
    if (extras) extras.showLoading('Matching the faces…');
    const refined = await generate(ctx.api, Object.assign({
      modelRef: data.editModel || undefined, slot: 'edit', prompt: ScenePrompts.refinePrompt(data.style),
      initImage: plate.b64, refImages: bodyRefs, strength: 0.55, steps: 6,
    }, TurnPictures.PAINT_SIZE));
    return refined && refined.b64 ? refined : plate;
  }

  static _extrasOf(turnEl) {
    const asst = turnEl && turnEl.querySelector('.cm-asst');
    return asst ? TurnExtrasView.of(asst) : null;
  }

  static _store(ctx, messageId, image, recipe, redrawSceneId) {
    const mime = image.mime || 'image/png';
    return StoryStore.change(ctx, 'assets', (data) => {
      data.images = data.images || {};
      data.images[messageId] = Object.assign({}, data.images[messageId], { b64: image.b64, mime }, recipe ? { gen: recipe } : {});
      const sceneId = recipe ? recipe.sceneId : (redrawSceneId || data.activeSceneId || null);
      data.lastShot = { b64: image.b64, mime, sceneId, messageId };
    });
  }
}
