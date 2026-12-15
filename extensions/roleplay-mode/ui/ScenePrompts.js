import RoleplayData from './RoleplayData.js';
import RoleplayPageAssets from './RoleplayPageAssets.js';

export default class ScenePrompts {
  static bodyRef(character, state) {
    const shared = RoleplayPageAssets.shared();
    if (shared) return shared.characterBodyRefForState(character, state);
    const outfits = Array.isArray(character.outfits) ? character.outfits : [];
    if (state && state.outfitId) {
      const byId = outfits.find((outfit) => outfit && outfit.id === state.outfitId && outfit.b64);
      if (byId) return byId.b64;
    }
    if (state && state.outfitDesc) {
      const wanted = ScenePrompts._outfitKey(state.outfitDesc);
      const byDescription = wanted && outfits.find((outfit) => outfit && outfit.b64 && ScenePrompts._outfitKey(outfit.desc) === wanted);
      if (byDescription) return byDescription.b64;
    }
    const current = character.currentOutfit && outfits.find((outfit) => outfit && outfit.id === character.currentOutfit);
    if (current && current.b64) return current.b64;
    if (character.figure && character.figure.b64) return character.figure.b64;
    const art = character.art || {};
    return (art.fullBody && art.fullBody.b64) || (art.base && art.base.b64) || (character.avatar && character.avatar.b64) || null;
  }

  static present(data, content) {
    const shared = RoleplayPageAssets.shared();
    if (shared) return shared.charactersForCurrentMoment(data, content);
    const characters = Array.isArray(data.characters) ? data.characters : [];
    const states = data.currentState && Array.isArray(data.currentState.characters) ? data.currentState.characters : [];
    const present = states
      .filter((state) => state && state.present !== false)
      .map((state) => {
        const character = characters.find((entry) => (state.charId && entry.id === state.charId)
          || (state.name && entry.name && entry.name.toLowerCase() === String(state.name).toLowerCase()));
        return character ? { char: character, state } : null;
      })
      .filter(Boolean);
    if (present.length) return present;
    const lower = String(content || '').toLowerCase();
    return characters
      .filter((character) => character.name && lower.includes(String(character.name).toLowerCase()))
      .map((character) => ({ char: character, state: null }));
  }

  static presentBodyRefs(data, content) {
    return ScenePrompts.present(data, content).slice(0, 2)
      .map((entry) => ScenePrompts.bodyRef(entry.char, entry.state)).filter(Boolean);
  }

  static reactionRefs(data, content, excludeMessageId) {
    const refs = ScenePrompts.presentBodyRefs(data, content);
    const sceneId = (data.currentState && data.currentState.sceneId) || data.activeSceneId || null;
    const last = data.lastShot;
    const continuity = (last && last.b64 && last.sceneId && last.sceneId === sceneId && last.messageId !== excludeMessageId) ? last.b64 : null;
    const scene = (data.scenes || []).find((entry) => entry.id === sceneId);
    const sceneRef = continuity || (scene && scene.bg && scene.bg.b64) || null;
    if (sceneRef) refs.push(sceneRef);
    return refs;
  }

  static fallbackPrompt(data, content) {
    const present = ScenePrompts.present(data, content).map(({ char, state }) => {
      const outfit = ((state && state.outfitDesc) || char.currentOutfitDesc || '').trim();
      return char.name + (char.description ? ' (' + char.description + ')' : '') + (outfit ? ', wearing ' + outfit : '');
    }).slice(0, 2).join(' and ');
    const framing = present ? 'waist-up shot, characters facing the viewer, detailed faces' : '';
    return [data.style, present ? 'featuring ' + present + ', shown in the scene' : '', ScenePrompts._gist(content), framing]
      .filter(Boolean).join('. ');
  }

  static paintedPrompt(data, content) {
    const people = ScenePrompts.present(data, content).slice(0, 2).map(({ char, state }) => {
      const look = (char.appearance || '').trim();
      const outfit = ((state && state.outfitDesc) || char.currentOutfitDesc || '').trim();
      const emotion = (state && state.emotion ? String(state.emotion).trim() : '');
      return char.name + (look ? ' (' + look + ')' : '') + (emotion ? ', ' + emotion : '') + (outfit ? ', wearing ' + outfit : '');
    }).join(' and ');
    const scene = RoleplayData.currentScene(data);
    const sceneBits = scene ? [scene.name, scene.description].filter(Boolean) : [];
    const sceneText = sceneBits.length ? 'set in ' + sceneBits.filter((value, index) => sceneBits.indexOf(value) === index).join(': ') : '';
    return [
      data.style,
      people ? 'featuring ' + people + ', shown together in the scene' : '',
      sceneText,
      ScenePrompts._gist(content),
      'one cohesive illustration of this exact moment: the characters naturally interacting, the camera angle and framing chosen to serve the action, faces detailed and expressive',
      'digital artwork, detailed background',
    ].filter(Boolean).join('. ');
  }

  static refinePrompt(style) {
    return [
      style ? 'Keep the established art style: ' + style + '.' : '',
      "Keep this image's background, scene, composition, framing and art style UNCHANGED; only fix the characters.",
      'Make each character EXACTLY match the character reference image(s): face, hair and current outfit.',
      'Do not add, remove, duplicate or move any people, and do not change the setting.',
    ].filter(Boolean).join(' ');
  }

  static _gist(content) {
    return String(content || '').replace(/[*_`#>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 220);
  }

  static _outfitKey(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9, ]/g, '').replace(/\s+/g, ' ').trim();
  }
}
