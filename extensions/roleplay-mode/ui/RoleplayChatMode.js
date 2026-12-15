import GearSection from './GearSection.js';
import RoleplayData from './RoleplayData.js';
import RoleplayPageAssets from './RoleplayPageAssets.js';
import RosterView from './RosterView.js';
import SetupSchema from './SetupSchema.js';
import StoryEdits from './StoryEdits.js';
import StoryModels from './StoryModels.js';
import StoryStore from './StoryStore.js';
import TurnBodyView from './TurnBodyView.js';
import TurnExtrasView from './TurnExtrasView.js';
import TurnPictures from './TurnPictures.js';
import UserTurnActions from './UserTurnActions.js';

export default class RoleplayChatMode {
  static OPENING = '(Begin the scene: set the stage and introduce the characters.)';

  static install(win) {
    if (!win.LumaChatExt) { console.error('[roleplay] LumaChatExt not present'); return null; }
    RoleplayPageAssets.inject(win.document);
    const mode = new RoleplayChatMode();
    win.LumaChatExt.registerMode(mode.descriptor());
    return mode;
  }

  constructor() {
    this._activity = new Map();
    this._progress = new Map();
    this._pictures = new TurnPictures();
    this._roster = new RosterView((charId) => this._editCharacter(this._rosterCtx, charId));
    this._rosterCtx = null;
  }

  descriptor() {
    return {
      id: 'roleplay',
      holdUntilReaction: true,
      openSetup: (api, ctx) => this.openSetup(api, ctx),
      startConversation: (api, ctx) => this.startConversation(api, ctx),
      onRestart: (ctx) => this.onRestart(ctx),
      onOpenConversation: (meta, ctx) => this.onOpenConversation(meta, ctx),
      onModelPicked: (ref, ctx) => this.onModelPicked(ref, ctx),
      applyTheme: (rootEl, meta, ctx) => this.applyTheme(rootEl, meta, ctx),
      renderGear: (pop, ctx, panel) => this.renderGear(pop, ctx, panel),
      decorateComposer: (els, ctx) => this.decorateComposer(els, ctx),
      renderTurnExtras: (turnEl, message, ctx) => this.renderTurnExtras(turnEl, message, ctx),
      onChatEvent: (event, ctx) => this.onChatEvent(event, ctx),
    };
  }

  async openSetup(api, ctx) {
    const [imageModels, languageModels] = await Promise.all([StoryModels.imageModels(api), StoryModels.languageModels(api)]);
    const schema = SetupSchema.setup(imageModels, languageModels);
    const host = ctx && typeof ctx.setupHost === 'function' ? ctx.setupHost() : null;
    const data = host && window.LumaChatExt.openSchemaInline
      ? await window.LumaChatExt.openSchemaInline(schema, { api, host })
      : await window.LumaChatExt.openSchemaModal(schema, { api });
    if (!data) return null;
    await StoryModels.applyChoice(api, data, languageModels.locals);
    const world = RoleplayData.normalize(data, {});
    const timeline = RoleplayPageAssets.timeline();
    if (timeline) { try { timeline.ensure(world); } catch (_) {} }
    return world;
  }

  async startConversation(api, ctx) {
    ctx.sendTurn(RoleplayChatMode.OPENING);
  }

  async onRestart(ctx) {
    const data = (ctx.meta && ctx.meta.data) || {};
    RoleplayData.restart(data);
    this._activity.clear();
    try { await StoryStore.save(ctx, data, 'reset'); } catch (_) {}
  }

  async onOpenConversation(meta, ctx) {
    const moved = await StoryStore.followThread(ctx);
    if (!moved) return;
    this._showRoster(ctx);
    this._applySceneBackground(ctx);
    if (moved.castChanged && ctx.refresh) ctx.refresh();
  }

  onModelPicked(ref, ctx) {
    if (!ref || typeof ref !== 'string' || !ctx || !ctx.conversationId || !(ctx.meta && ctx.meta.data)) return null;
    return StoryStore.change(ctx, 'assets', (data) => { data.llmModel = ref; });
  }

  applyTheme(rootEl, meta, ctx) {
    this._applySceneBackground(Object.assign({}, ctx, { meta }));
  }

  renderGear(pop, ctx, panel) {
    new GearSection(ctx, panel, this._pictures).mount(pop);
  }

  decorateComposer(els, ctx) {
    if (!els.composer) return;
    this._showRoster(ctx);
  }

  renderTurnExtras(turnEl, message, ctx) {
    if (!message) return;
    if (message.role === 'user') { UserTurnActions.on(turnEl, () => this._removeTurn(ctx, message, turnEl)); return; }
    if (message.role !== 'assistant') return;
    this._pictures.latestReply = message;
    const asst = turnEl.querySelector('.cm-asst');
    if (!asst) return;
    if (message.content) turnEl._rpContent = message.content;
    this._renderBody(turnEl, message.content, ctx, false);
    const extras = this._extras(asst, turnEl, message, ctx);
    this._restorePicture(extras, message, ctx);
    extras.showActivity(this._activityFor(ctx, message.id));
  }

  onChatEvent(event, ctx) {
    if (!event) return;
    const payload = event.payload || {};
    const handler = this._eventHandlers()[event.type];
    if (handler) handler(payload, ctx);
  }

  _eventHandlers() {
    return {
      'mode:image-start': (payload, ctx) => this._onImageStart(payload, ctx),
      'mode:activity': (payload, ctx) => this._onActivity(payload, ctx),
      'mode:progress': (payload, ctx) => this._onProgress(payload, ctx),
      'mode:image-stage': (payload, ctx) => this._onImageStage(payload, ctx),
      'mode:image-fail': (payload, ctx) => this._onImageFail(payload, ctx),
      'mode:content': (payload, ctx) => this._onContent(payload, ctx),
      'mode:image': (payload, ctx) => this._onImage(payload, ctx),
      'mode:world': (payload, ctx) => this._onWorld(payload, ctx),
      'mode:scene-art': (payload, ctx) => this._onSceneArt(payload, ctx),
    };
  }

  _onImageStart(payload, ctx) {
    const progress = this._progress.get(payload.messageId) || {};
    this._progress.set(payload.messageId, progress);
    const extras = this._extrasOf(ctx, payload.messageId);
    if (extras) extras.showLoading(progress.label);
  }

  _onActivity(payload, ctx) {
    if (!payload.messageId) return;
    this._activity.set(payload.messageId, { status: payload.status, label: payload.label || '', steps: payload.steps || [], changes: payload.changes || [] });
    const turnEl = ctx.turnElForMessage(payload.messageId);
    if (turnEl && turnEl.dataset && turnEl.dataset.msgId && turnEl.dataset.msgId !== payload.messageId) return;
    const extras = this._extrasOf(ctx, payload.messageId);
    if (extras) extras.showActivity(this._activity.get(payload.messageId));
  }

  _onProgress(payload, ctx) {
    if (payload.phase === 'world' && !payload.done) return;
    const extras = this._extrasOf(ctx, payload.messageId);
    if (payload.done) {
      this._progress.delete(payload.messageId);
      if (extras) extras.clearLoading();
      return;
    }
    const progress = this._progress.get(payload.messageId) || {};
    progress.label = payload.label;
    this._progress.set(payload.messageId, progress);
    if (extras) extras.showLoading(payload.label);
  }

  _onImageStage(payload, ctx) {
    const progress = this._progress.get(payload.messageId) || {};
    progress.stageB64 = payload.b64;
    progress.stageMime = payload.mime;
    this._progress.set(payload.messageId, progress);
    const extras = this._extrasOf(ctx, payload.messageId);
    if (extras) extras.showStage(payload.b64, payload.mime);
  }

  _onImageFail(payload, ctx) {
    this._progress.delete(payload.messageId);
    const extras = this._extrasOf(ctx, payload.messageId);
    if (extras) extras.clearLoading();
  }

  _onContent(payload, ctx) {
    const turnEl = ctx.turnElForMessage(payload.messageId);
    if (!turnEl || typeof payload.content !== 'string') return;
    turnEl._rpContent = payload.content;
    this._renderBody(turnEl, payload.content, ctx, true);
  }

  _onImage(payload, ctx) {
    this._progress.delete(payload.messageId);
    const turnEl = ctx.turnElForMessage(payload.messageId);
    const asst = turnEl && turnEl.querySelector('.cm-asst');
    if (!asst) return;
    const extras = TurnExtrasView.of(asst);
    if (extras) extras.showImage({ b64: payload.b64, mime: payload.mime });
    if (ctx.meta && ctx.meta.data) {
      ctx.meta.data.images = ctx.meta.data.images || {};
      ctx.meta.data.images[payload.messageId] = Object.assign({}, ctx.meta.data.images[payload.messageId], { b64: payload.b64, mime: payload.mime });
    }
  }

  _onWorld(payload, ctx) {
    if (!ctx.meta) return;
    ctx.meta.data = ctx.meta.data || {};
    const data = ctx.meta.data;
    RoleplayChatMode._adoptWorld(data, payload);
    this._showRoster(ctx);
    if (payload.sceneChanged) this._applySceneBackground(ctx, { keepWhenNone: true });
    if (payload.newCharIds && payload.newCharIds.length && payload.messageId) {
      const turnEl = ctx.turnElForMessage(payload.messageId);
      if (turnEl && turnEl._rpContent) this._renderBody(turnEl, turnEl._rpContent, ctx, true);
    }
  }

  _onSceneArt(payload, ctx) {
    if (!ctx.meta || !ctx.meta.data) return;
    const data = ctx.meta.data;
    const scene = (data.scenes || []).find((entry) => entry.id === payload.sceneId);
    if (scene) scene.bg = { b64: payload.b64, mime: payload.mime };
    const current = RoleplayData.currentScene(data);
    if (data.options && data.options.sceneBackground && current && current.id === payload.sceneId) ctx.applyBackground(payload.b64, payload.mime);
  }

  static _adoptWorld(data, payload) {
    const timeline = RoleplayPageAssets.timeline();
    if (timeline) {
      try { timeline.adoptHead(data, payload); } catch (_) {}
      return;
    }
    if (Array.isArray(payload.characters)) data.characters = payload.characters;
    if (Array.isArray(payload.scenes)) data.scenes = payload.scenes;
    if (payload.activeSceneId !== undefined) data.activeSceneId = payload.activeSceneId;
    if (payload.currentState !== undefined) data.currentState = payload.currentState;
    if (payload.story !== undefined) data.story = payload.story;
  }

  _renderBody(turnEl, content, ctx, again) {
    const body = turnEl.querySelector('.cm-asst-body');
    if (!body || !content || (!again && body.dataset.rpRendered === '1')) return;
    body.dataset.rpRendered = '1';
    const characters = (ctx.meta && ctx.meta.data && ctx.meta.data.characters) || [];
    TurnBodyView.on(body, (charId) => this._editCharacter(ctx, charId)).show(content, characters);
  }

  _extras(asst, turnEl, message, ctx) {
    return TurnExtrasView.on(asst, {
      cancelImage: () => RoleplayChatMode._abortImage(),
      regenerate: () => this._pictures.redraw(ctx, message, turnEl),
      remove: () => this._removeTurn(ctx, message, turnEl),
    });
  }

  _extrasOf(ctx, messageId) {
    const turnEl = ctx.turnElForMessage(messageId);
    const asst = turnEl && turnEl.querySelector('.cm-asst');
    return asst ? TurnExtrasView.of(asst) : null;
  }

  _restorePicture(extras, message, ctx) {
    const data = (ctx.meta && ctx.meta.data) || {};
    const stored = message.id && data.images && data.images[message.id];
    if (stored && stored.b64) { if (!extras.hasImage) extras.showImage(stored); return; }
    if (!message.id || !this._progress.has(message.id)) return;
    const progress = this._progress.get(message.id);
    extras.showLoading(progress.label);
    if (progress.stageB64) extras.showStage(progress.stageB64, progress.stageMime);
  }

  _activityFor(ctx, messageId) {
    if (!messageId) return null;
    if (this._activity.has(messageId)) return this._activity.get(messageId);
    const timeline = RoleplayPageAssets.timeline();
    const data = ctx && ctx.meta && ctx.meta.data;
    const point = timeline && data ? timeline.entry(data, messageId) : null;
    return (point && point.activity) || null;
  }

  async _removeTurn(ctx, message, turnEl) {
    if (await StoryEdits.removeTurn(ctx, message, turnEl)) this._activity.delete(message.id);
  }

  async _editCharacter(ctx, charId) {
    if (!ctx || !await StoryEdits.editCharacter(ctx, charId)) return;
    this._showRoster(ctx);
    if (ctx.refresh) ctx.refresh();
  }

  _showRoster(ctx) {
    this._rosterCtx = ctx;
    this._roster.show((ctx.meta && ctx.meta.data) || {});
  }

  _applySceneBackground(ctx, { keepWhenNone } = {}) {
    const data = (ctx.meta && ctx.meta.data) || {};
    const scene = RoleplayData.currentScene(data);
    const on = data.options && data.options.sceneBackground;
    if (on && scene && scene.bg && scene.bg.b64) ctx.applyBackground(scene.bg.b64, scene.bg.mime);
    else if (!keepWhenNone && typeof ctx.clearBackground === 'function') ctx.clearBackground();
  }

  static async _abortImage() {
    try {
      const imageApi = window.llmDiagAPI && window.llmDiagAPI.image;
      if (imageApi && typeof imageApi.generateAbort === 'function') await imageApi.generateAbort();
    } catch (_) {}
  }
}
