import GalleryView from './GalleryView.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import RoleplayData from './RoleplayData.js';
import SetupSchema from './SetupSchema.js';
import StoryEdits from './StoryEdits.js';
import StoryStore from './StoryStore.js';

export default class GearSection {
  static TOGGLES = [
    { key: 'prosePolish', label: 'Polish each reply', title: 'An extra pass that rewrites stock phrases; best on larger models.' },
    { key: 'noSamplers', label: 'Plain sampling (no DRY)', title: 'Turns off the anti-repetition sampler on local models: steadier wording, more repetition.' },
    { key: 'autoImage', label: 'Draw the scene as it changes', title: 'Create an image when the visible scene changes.' },
    { key: 'sceneBackground', label: 'Scene art as chat background', title: 'Update the chat background to match the environment.' },
    { key: 'autoAvatarArt', label: 'Draw new characters', title: 'Auto-generate character art as new characters appear.' },
    { key: 'pauseWorld', label: 'Pause world updates', title: 'Stop updating the story memory, cast, scene and character notes after each reply (no bookkeeping calls, no scene images). The story stays as it is until you turn this off.' },
    { key: 'verboseLog', label: 'Verbose turn log', title: 'Record every turn to a file: the prompt as sent with its size, the reply and reasoning, each bookkeeping call and answer, the state changes, and what edits, regenerations and deletions did to the story.' },
  ];

  static MEDIA_KEYS = { image: 'baseModel', edit: 'editModel' };

  static NO_REPLY_MS = 1500;

  static PAINT_TITLE = 'Paint the current moment: the scene guides the image loosely, the camera serves the action, and faces are locked from the character references';
  static THINKING_TITLE = 'For models that reason before answering. Brief caps the thinking (about ten seconds before the reply starts); Off answers at once; Full leaves the model alone.';

  static MARKUP = '<div class="cm-gear-sec">Roleplay <span class="cm-gear-sub">applies from the next reply</span></div>'
    + '<label class="cm-gear-field" title="How long the narrator may write; a small move still gets a short reply."><span>Reply length</span>'
    + '<select class="rp-gear-length" res="lengthMode" res-options="lengthOptions" res-onchange="res.saveLength"></select></label>'
    + '<label class="cm-gear-field" title="How the narrator writes, e.g. dry noir, clipped sentences."><span>Tone</span>'
    + '<input type="text" class="rp-gear-tone" placeholder="e.g. dry noir" res="tone" res-onchange="res.saveTone" res-onkeydown="res.toneKey"></label>'
    + `<label class="cm-gear-field" title="${GearSection.THINKING_TITLE}"><span>Narrator thinking</span>`
    + '<select class="rp-gear-thinking" res="thinking" res-options="thinkingOptions" res-onchange="res.saveThinking"></select></label>'
    + '<div class="rp-gear-toggles" res="toggles" res-use="gearToggle" res-container></div>'
    + '<button type="button" class="cm-gear-row rp-gear-log" res-display="logPath" res="logLabel" res-onclick="res.copyLog" '
    + 'res-attr="{ title: logTitle }"></button>'
    + '<div class="rp-gear-media" res-scope res-display="hasMedia"></div>'
    + '<div class="cm-gear-sec">Story</div>'
    + '<label class="cm-gear-field" title="Move the story to another scene." res-display="sceneOptions.length"><span>Scene</span>'
    + '<select class="rp-gear-scene" res="sceneId" res-options="sceneOptions" res-onchange="res.pickScene"></select></label>'
    + GearSection._row('rp-gear-gallery', 'Gallery', 'All images in this roleplay (remove / manage outfits)', 'gallery')
    + `<button type="button" class="cm-gear-row rp-gear-createimg" title="${GearSection.PAINT_TITLE}" res="paintLabel" `
    + 'res-onclick="res.paint" res-attr="{ disabled: paintBusy }"></button>'
    + '<button type="button" class="cm-gear-row rp-gear-clear" title="Reset outfits, poses, presence and per-turn images to a fresh start (keeps characters, scenes and their art)" '
    + 'res="clearLabel" res-onclick="res.clear"></button>'
    + GearSection._row('rp-gear-edit', 'Edit everything…', 'Premise, who you are, models, characters, scenes and image options', 'edit');

  static TOGGLE = '<label class="cm-gear-tool rp-gear-toggle" res-attr="{ title: title }">'
    + '<input type="checkbox" res-prop="checked" res-onchange="res.toggleOption" res-attr="{ \'data-option\': key }"><span res-prop="label"></span></label>';

  constructor(ctx, panel, pictures) {
    this._ctx = ctx;
    this._panel = panel;
    this._pictures = pictures;
    this._view = new ResonantView({
      markup: GearSection.MARKUP,
      templates: { gearToggle: GearSection.TOGGLE },
      state: this._state(),
      handlers: {
        saveLength: () => this._save((data) => { data.lengthMode = this._view.state.lengthMode; }),
        saveTone: () => this._save((data) => { data.tone = String(this._view.state.tone || '').trim(); }),
        toneKey: (_item, event) => GearSection._leaveOnEnter(event),
        saveThinking: () => this._saveOption('narratorThinking', this._view.state.thinking),
        toggleOption: (row) => this._saveOption(row.key, !!row.checked),
        copyLog: (_item, event) => this._copyLog(event),
        pickScene: () => this._pickScene(),
        gallery: () => this._gallery(),
        paint: () => this._paint(),
        clear: () => this._clear(),
        edit: () => this._edit(),
      },
    });
  }

  mount(host) {
    this._view.mount(host);
    this._view.flush();
    if (this._view.state.hasMedia) this._fillMedia(host.querySelector('.rp-gear-media'));
    return this;
  }

  _state() {
    const data = this._data();
    const options = data.options || {};
    const scenes = Array.isArray(data.scenes) ? data.scenes : [];
    const logPath = options.verboseLog && data.turnLog && data.turnLog.md ? data.turnLog.md : '';
    return {
      lengthOptions: SetupSchema.LENGTH_OPTIONS,
      lengthMode: RoleplayData.LENGTH_MODES.includes(data.lengthMode) ? data.lengthMode : 'balanced',
      tone: String(data.tone || ''),
      thinkingOptions: SetupSchema.THINKING_OPTIONS,
      thinking: ['off', 'brief', 'full'].includes(options.narratorThinking) ? options.narratorThinking : 'brief',
      toggles: GearSection.TOGGLES.map((toggle) => Object.assign({ checked: !!options[toggle.key] }, toggle)),
      logPath,
      logTitle: logPath + '\nThe readable log; the .jsonl file beside it holds every event in full.',
      logLabel: 'Copy turn log path',
      hasMedia: !!(this._panel && typeof this._panel.mediaModels === 'function'),
      sceneOptions: scenes.map((scene) => ({ value: scene.id, label: scene.name || '(scene)' })),
      sceneId: (data.currentState && data.currentState.sceneId) || data.activeSceneId || '',
      paintLabel: this._pictures.busyLabel || 'Create image',
      paintBusy: !!this._pictures.busyLabel,
      clearLabel: 'Clear story state',
      clearArmed: false,
    };
  }

  _data() {
    return (this._ctx.meta && this._ctx.meta.data) || {};
  }

  _save(apply) {
    return StoryStore.change(this._ctx, 'assets', apply);
  }

  _saveOption(key, value) {
    return this._save((data) => { data.options = Object.assign({}, data.options || {}, { [key]: value }); });
  }

  _fillMedia(holder) {
    this._panel.mediaModels(holder, {
      jobs: Object.keys(GearSection.MEDIA_KEYS),
      picks: () => {
        const data = this._data();
        return { image: data.baseModel || '', edit: data.editModel || '' };
      },
      pick: (job, id) => this._save((data) => { data[GearSection.MEDIA_KEYS[job]] = id || ''; }),
    });
  }

  async _copyLog(event) {
    if (event) event.preventDefault();
    const path = this._view.state.logPath;
    try {
      await navigator.clipboard.writeText(path);
      this._update({ logLabel: 'Path copied' });
    } catch (_) {
      this._update({ logLabel: path });
    }
  }

  _pickScene() {
    const scenes = Array.isArray(this._data().scenes) ? this._data().scenes : [];
    const picked = scenes.find((scene) => scene.id === this._view.state.sceneId);
    if (picked) StoryEdits.switchScene(this._ctx, picked);
  }

  _gallery() {
    this._close();
    new GalleryView(this._ctx).open();
  }

  _paint() {
    if (!this._pictures.latestReply) {
      if (this._pictures.busyLabel) return;
      this._update({ paintLabel: 'No response yet' });
      setTimeout(() => this._update({ paintLabel: this._pictures.busyLabel || 'Create image' }), GearSection.NO_REPLY_MS);
      return;
    }
    if (this._pictures.latestReply.id) this._close();
    this._pictures.paint(this._ctx, (label) => this._update({ paintLabel: label || 'Create image', paintBusy: !!label }));
  }

  _clear() {
    if (!this._view.state.clearArmed) {
      this._update({ clearArmed: true, clearLabel: 'Click again to confirm' });
      return;
    }
    this._close();
    StoryEdits.clearStory(this._ctx);
  }

  async _edit() {
    this._close();
    if (await StoryEdits.editSettings(this._ctx) && this._ctx.refresh) this._ctx.refresh();
  }

  _update(values) {
    this._view.set(values).flush();
  }

  _close() {
    if (this._panel && this._panel.close) this._panel.close();
  }

  static _leaveOnEnter(event) {
    if (!event || event.key !== 'Enter') return;
    event.preventDefault();
    event.target.blur();
  }

  static _row(cls, label, title, on) {
    return `<button type="button" class="cm-gear-row ${cls}" title="${title}" res-onclick="res.${on}">${label}</button>`;
  }
}
