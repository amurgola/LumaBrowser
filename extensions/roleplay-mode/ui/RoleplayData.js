import RoleplayPageAssets from './RoleplayPageAssets.js';

export default class RoleplayData {
  static LENGTH_MODES = ['snappy', 'balanced', 'lush'];
  static IMAGE_PROFILES = ['fast', 'balanced', 'quality'];
  static HARMONIZE_MODES = ['auto', 'on', 'off'];

  static normalize(data, previous) {
    const prev = previous || {};
    RoleplayData._normalizeCast(data);
    RoleplayData._normalizeOptions(data, prev);
    RoleplayData._keepActiveScene(data, prev);
    RoleplayData._keepMemory(data, prev);
    const shared = RoleplayPageAssets.shared();
    if (shared) { try { shared.migrateData(data); } catch (_) {} }
    return data;
  }

  static normalizeProfile(character) {
    const form = character.profile && typeof character.profile === 'object' ? character.profile : {};
    const tells = Array.isArray(form.tells)
      ? form.tells
      : String(form.tells || '').split(/;|\n/).map((tell) => tell.trim()).filter(Boolean);
    const bonds = Object.assign({}, form.bonds && typeof form.bonds === 'object' ? form.bonds : {});
    if (form.bondUser !== undefined) {
      const bond = String(form.bondUser || '').trim();
      if (bond) bonds.user = bond; else delete bonds.user;
    }
    character.profile = {
      history: String(form.history || '').trim(),
      voice: String(form.voice || '').trim(),
      wants: String(form.wants || '').trim(),
      hides: String(form.hides || '').trim(),
      tells: tells.slice(0, 3),
      bonds,
    };
    return character;
  }

  static profileFormView(current) {
    const view = Object.assign({}, current);
    view.characters = (current.characters || []).map((character) => {
      if (!character) return character;
      const profile = character.profile && typeof character.profile === 'object' ? character.profile : {};
      return Object.assign({}, character, {
        profile: Object.assign({}, profile, {
          tells: Array.isArray(profile.tells) ? profile.tells.join('; ') : (profile.tells || ''),
          bondUser: (profile.bonds && profile.bonds.user) || '',
        }),
      });
    });
    return view;
  }

  static resetMemory(data) {
    data.story = { turn: 0, clock: { day: 1, timeOfDay: '', weather: '' }, summary: '', summaryTurn: 0, ledger: [], threads: [] };
    for (const character of (data.characters || [])) {
      if (!character) continue;
      character.chronicle = { arc: '', beats: [] };
      character.state = { present: false };
    }
    for (const scene of (data.scenes || [])) { if (scene) delete scene.memory; }
  }

  static clearedCopy(current) {
    let data;
    try { data = JSON.parse(JSON.stringify(current)); } catch (_) { data = Object.assign({}, current); }
    (data.characters || []).forEach((character) => {
      if (!character) return;
      character.currentOutfit = null;
      character.currentOutfitDesc = '';
      character.currentSlots = null;
      character.outfits = [];
      character.figure = null;
      if (character.art) character.art.figures = {};
    });
    const firstScene = (data.scenes || [])[0];
    data.currentState = { sceneId: data.activeSceneId || (firstScene && firstScene.id) || null, characters: [] };
    data.images = {};
    data.lastShot = null;
    data.assetRetry = {};
    RoleplayData.resetMemory(data);
    return data;
  }

  static restart(data) {
    data.images = {};
    data.lastShot = null;
    data.assetRetry = {};
    for (const scene of (data.scenes || [])) { scene.bg = null; }
    if (Array.isArray(data.scenes) && data.scenes.length) data.activeSceneId = data.scenes[0].id;
    data.currentState = { sceneId: data.activeSceneId || null, characters: [] };
    for (const character of (data.characters || [])) {
      character.art = null;
      character.figure = null;
      character.outfits = [];
      character.currentOutfit = null;
      character.currentOutfitDesc = '';
      character.currentSlots = null;
    }
    RoleplayData.resetMemory(data);
  }

  static currentScene(data) {
    const sceneId = (data.currentState && data.currentState.sceneId) || data.activeSceneId;
    return (data.scenes || []).find((scene) => scene.id === sceneId);
  }

  static newId(prefix, index) {
    return prefix + '_' + Date.now().toString(36) + '_' + index + '_' + Math.random().toString(36).slice(2, 6);
  }

  static _normalizeCast(data) {
    data.characters = (data.characters || [])
      .filter((character) => character && character.name)
      .map((character, index) => (character.id ? character : Object.assign({
        id: RoleplayData.newId('char', index),
        seed: Math.floor(Math.random() * 2000000000),
      }, character)))
      .map(RoleplayData.normalizeProfile);
    data.protagonist = RoleplayData._normalizeProtagonist(data.protagonist);
    data.tone = String(data.tone || '').trim();
    if (!RoleplayData.LENGTH_MODES.includes(data.lengthMode)) data.lengthMode = 'balanced';
    data.scenes = (data.scenes || [])
      .filter((scene) => scene && scene.name)
      .map((scene, index) => (scene.id ? scene : Object.assign({ id: RoleplayData.newId('scene', index) }, scene)));
  }

  static _normalizeProtagonist(protagonist) {
    const source = protagonist && typeof protagonist === 'object' ? protagonist : {};
    return {
      name: String(source.name || '').trim(),
      pronouns: String(source.pronouns || '').trim(),
      appearance: String(source.appearance || '').trim(),
      persona: String(source.persona || '').trim(),
    };
  }

  static _normalizeOptions(data, prev) {
    const options = data.options = data.options || {};
    if (!RoleplayData.IMAGE_PROFILES.includes(options.imageProfile)) options.imageProfile = 'balanced';
    if (!RoleplayData.HARMONIZE_MODES.includes(options.harmonizeMode)) {
      const oldValue = prev.options && prev.options.harmonize;
      options.harmonizeMode = oldValue === undefined ? 'auto' : (oldValue ? 'on' : 'off');
    }
    options.harmonize = options.harmonizeMode === 'on'
      || (options.harmonizeMode === 'auto' && options.imageProfile === 'quality');
    if (options.harmonizeMode === 'auto') {
      options.harmonizeStrength = options.harmonize ? 0.07 : 0;
    } else if (!(Number(options.harmonizeStrength) >= 0 && Number(options.harmonizeStrength) <= 1)) {
      options.harmonizeStrength = options.harmonize ? 0.07 : 0;
    }
    if (Object.keys(prev).length && RoleplayData._renderSettings(data) !== RoleplayData._renderSettings(prev)) {
      options.artRevision = (Number(prev.options && prev.options.artRevision) || 0) + 1;
    }
  }

  static _renderSettings(data) {
    return JSON.stringify({
      baseModel: data.baseModel || '',
      editModel: data.editModel || '',
      style: data.style || '',
      imageProfile: (data.options && data.options.imageProfile) || 'balanced',
      harmonizeMode: (data.options && data.options.harmonizeMode) || 'auto',
      harmonizeStrength: Number(data.options && data.options.harmonizeStrength) || 0,
      resolutions: (data.options && data.options.resolutions) || null,
    });
  }

  static _keepActiveScene(data, prev) {
    if (!data.scenes.find((scene) => scene.id === data.activeSceneId)) {
      data.activeSceneId = data.scenes[0] ? data.scenes[0].id : null;
    }
    data.currentState = data.currentState || prev.currentState || { sceneId: data.activeSceneId || null, characters: [] };
    if (!data.currentState.sceneId || !data.scenes.find((scene) => scene.id === data.currentState.sceneId)) {
      data.currentState.sceneId = data.activeSceneId || null;
    }
    data.currentState.characters = Array.isArray(data.currentState.characters) ? data.currentState.characters : [];
  }

  static _keepMemory(data, prev) {
    data.images = data.images || prev.images || {};
    data.story = data.story || prev.story;
    if (!data.timeline && prev.timeline) data.timeline = prev.timeline;
    if (data.headId === undefined && prev.headId !== undefined) data.headId = prev.headId;
    const prevCharacters = Array.isArray(prev.characters) ? prev.characters : [];
    for (const character of data.characters) {
      const was = prevCharacters.find((old) => old && old.id === character.id);
      if (!was) continue;
      if (!character.chronicle && was.chronicle) character.chronicle = was.chronicle;
      if (!character.state && was.state) character.state = was.state;
      for (const [who, text] of Object.entries((was.profile && was.profile.bonds) || {})) {
        if (who !== 'user' && !character.profile.bonds[who]) character.profile.bonds[who] = text;
      }
    }
  }
}
