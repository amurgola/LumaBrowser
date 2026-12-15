import RoleplayData from './RoleplayData.js';
import RoleplayPageAssets from './RoleplayPageAssets.js';
import SetupSchema from './SetupSchema.js';
import StoryModels from './StoryModels.js';
import StoryStore from './StoryStore.js';

export default class StoryEdits {
  static async editSettings(ctx) {
    if (StoryStore.held(ctx)) return false;
    const api = ctx.api;
    const current = (ctx.meta && ctx.meta.data) || {};
    const [imageModels, languageModels] = await Promise.all([StoryModels.imageModels(api), StoryModels.languageModels(api)]);
    const edited = await window.LumaChatExt.openSchemaModal(SetupSchema.edit(imageModels, languageModels), { api, initial: RoleplayData.profileFormView(current) });
    if (!edited) return false;
    await StoryModels.applyChoice(api, edited, languageModels.locals);
    await StoryStore.save(ctx, RoleplayData.normalize(edited, current), 'definitions', current);
    return true;
  }

  static async editCharacter(ctx, charId) {
    if (StoryStore.held(ctx)) return false;
    const data = (ctx.meta && ctx.meta.data) || {};
    const characters = Array.isArray(data.characters) ? data.characters : [];
    const character = characters.find((entry) => entry.id === charId);
    if (!character) return false;
    const edited = await window.LumaChatExt.openSchemaModal(SetupSchema.character(character.name), { api: ctx.api, initial: StoryEdits._characterForm(data, character) });
    if (!edited) return false;
    const merged = RoleplayData.normalizeProfile(Object.assign({}, character, {
      art: edited.art || character.art,
      description: edited.description !== undefined ? edited.description : character.description,
      appearance: edited.appearance !== undefined ? edited.appearance : character.appearance,
      profile: Object.assign({}, edited.profile || {}, { bonds: (character.profile && character.profile.bonds) || {} }),
    }));
    const nextCharacters = characters.map((entry) => (entry.id === charId ? merged : entry));
    await StoryStore.save(ctx, Object.assign({}, data, { characters: nextCharacters }), 'definitions', data);
    return true;
  }

  static async switchScene(ctx, scene) {
    const options = (ctx.meta && ctx.meta.data && ctx.meta.data.options) || {};
    await StoryStore.change(ctx, 'head', (data) => {
      data.activeSceneId = scene.id;
      data.currentState = Object.assign({}, data.currentState || {}, { sceneId: scene.id });
    });
    if (options.sceneBackground && scene.bg && scene.bg.b64) ctx.applyBackground(scene.bg.b64, scene.bg.mime);
  }

  static async clearStory(ctx) {
    if (StoryStore.held(ctx)) return;
    const data = RoleplayData.clearedCopy((await StoryStore.stored(ctx)) || {});
    try { await StoryStore.save(ctx, data, 'reset'); } catch (_) {}
    if (ctx.refresh) ctx.refresh();
  }

  static async removeTurn(ctx, message, turnEl) {
    if (!message || !message.id || StoryStore.held(ctx)) return false;
    try {
      if (ctx.api && ctx.api.conv && ctx.api.conv.deleteMessage) await ctx.api.conv.deleteMessage(message.id);
      await StoryStore.change(ctx, 'assets', (data) => StoryEdits._forgetMessage(data, message.id));
      turnEl.remove();
      if (ctx.refresh) ctx.refresh();
      return true;
    } catch (_) { return false; }
  }

  static _forgetMessage(data, messageId) {
    if (data.images && data.images[messageId]) delete data.images[messageId];
    if (data.lastShot && data.lastShot.messageId === messageId) data.lastShot = null;
    const timeline = RoleplayPageAssets.timeline();
    const shared = RoleplayPageAssets.shared();
    if (timeline) { try { timeline.forget(data, messageId); } catch (_) {} }
    if (shared && shared.forgetTurn) { try { shared.forgetTurn(data, messageId); } catch (_) {} }
  }

  static _characterForm(data, character) {
    const view = RoleplayData.profileFormView({ characters: [character] }).characters[0];
    return {
      name: character.name || '',
      description: character.description || '',
      appearance: character.appearance || '',
      profile: view.profile,
      style: data.style || '',
      baseModel: data.baseModel || '',
      editModel: data.editModel || '',
      scenario: data.scenario || '',
      art: character.art || {},
    };
  }
}
