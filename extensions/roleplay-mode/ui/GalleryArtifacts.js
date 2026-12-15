export default class GalleryArtifacts {
  static ART_KEYS = ['base', 'happy', 'sad', 'angry', 'fullBody'];

  static collect(data) {
    const items = [];
    const images = data.images || {};
    for (const messageId of Object.keys(images)) {
      const image = images[messageId];
      if (image && image.b64) items.push({ id: 'image:' + messageId, group: 'Scene shots', b64: image.b64, mime: image.mime, label: 'turn image', kind: 'image', key: messageId });
    }
    for (const scene of (data.scenes || [])) {
      if (scene.bg && scene.bg.b64) items.push({ id: 'scene:' + scene.id, group: 'Scenes', b64: scene.bg.b64, mime: scene.bg.mime, label: scene.name || 'scene', kind: 'scene', key: scene.id });
    }
    for (const character of (data.characters || [])) items.push(...GalleryArtifacts._characterItems(character));
    return items;
  }

  static remove(data, item) {
    if (item.kind === 'image') {
      if (data.images) delete data.images[item.key];
      if (data.lastShot && data.lastShot.messageId === item.key) data.lastShot = null;
      return;
    }
    if (item.kind === 'scene') {
      const scene = (data.scenes || []).find((entry) => entry.id === item.key);
      if (scene) scene.bg = null;
      return;
    }
    const character = (data.characters || []).find((entry) => entry.id === item.charId);
    if (character) GalleryArtifacts._removeCharacterArt(character, item);
  }

  static wear(data, item) {
    const character = (data.characters || []).find((entry) => entry.id === item.charId);
    const outfit = character && Array.isArray(character.outfits) && character.outfits.find((entry) => entry.id === item.outfitId);
    if (!outfit) return false;
    character.currentOutfit = item.outfitId;
    character.currentOutfitDesc = outfit.desc || character.currentOutfitDesc || '';
    const moment = data.currentState && Array.isArray(data.currentState.characters)
      ? data.currentState.characters.find((entry) => entry.charId === character.id)
      : null;
    if (moment) {
      moment.outfitId = item.outfitId;
      moment.outfitDesc = character.currentOutfitDesc;
    }
    return true;
  }

  static _characterItems(character) {
    const items = [];
    const group = character.name || 'Character';
    const art = character.art || {};
    for (const key of GalleryArtifacts.ART_KEYS) {
      if (art[key] && art[key].b64) items.push({ id: 'art:' + character.id + ':' + key, group, b64: art[key].b64, mime: art[key].mime, label: key === 'base' ? 'face' : key, kind: 'art', charId: character.id, artKey: key });
    }
    for (const emotion of (art.extraEmotions || [])) {
      if (emotion && emotion.b64) items.push({
        id: 'emotion:' + character.id + ':' + emotion.id, group, b64: emotion.b64, mime: emotion.mime,
        label: 'emotion: ' + (emotion.name || 'custom'), kind: 'extraEmotion', charId: character.id, emotionId: emotion.id,
      });
    }
    if (character.figure && character.figure.b64) items.push({ id: 'figure:' + character.id, group, b64: character.figure.b64, mime: character.figure.mime, label: 'figure', kind: 'figure', charId: character.id });
    for (const outfit of (character.outfits || [])) {
      if (!(outfit && outfit.b64)) continue;
      const label = 'Outfit: ' + (outfit.desc || outfit.name || 'unnamed');
      items.push({
        id: 'outfit:' + character.id + ':' + outfit.id, group, b64: outfit.b64, mime: outfit.mime, label, title: group + ' · ' + label,
        kind: 'outfit', charId: character.id, outfitId: outfit.id, current: character.currentOutfit === outfit.id,
      });
    }
    return items;
  }

  static _removeCharacterArt(character, item) {
    if (item.kind === 'art' && character.art) delete character.art[item.artKey];
    else if (item.kind === 'extraEmotion' && character.art) {
      character.art.extraEmotions = (character.art.extraEmotions || []).filter((emotion) => emotion.id !== item.emotionId);
    } else if (item.kind === 'figure') character.figure = null;
    else if (item.kind === 'outfit') {
      character.outfits = (character.outfits || []).filter((outfit) => outfit.id !== item.outfitId);
      if (character.currentOutfit === item.outfitId) {
        const next = character.outfits[0] || null;
        character.currentOutfit = next ? next.id : null;
        character.currentOutfitDesc = next ? (next.desc || '') : '';
      }
    }
  }
}
